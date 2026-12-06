/**
 * Exam-Horizon FSRS Spaced Repetition Engine (standalone, zero DOM dependencies).
 *
 * Designed for short-to-medium study horizons (e.g. a 4-day exam countdown),
 * combining the FSRS-4.5 power-law forgetting curve:
 *
 *     R(t, S) = (1 + F * t / S) ^ C   with F = 19/81, C = -0.5  => R(S, S) = 0.90
 *
 * with per-card Difficulty (D in [1, 10]), Stability (S in hours), intra-session
 * relearning steps (turn-spaced so failed cards return 2-4 turns later, never
 * back-to-back), and exam-deadline readiness projection.
 *
 * Grades (inferred automatically from performance, no self-rating needed):
 *   1 = Again  (wrong after retries or revealed solution)
 *   2 = Hard   (2nd try, accent/gender nudge, or used hint/example)
 *   3 = Good   (clean 1st try without hint/example)
 *   4 = Easy   (fast clean 1st try without hint/example)
 *
 * Reusable across browser (window.ExamSRS) and Node tests (module.exports).
 */
(function (root) {
  'use strict';

  const HOUR_MS = 3600 * 1000;
  const F = 19 / 81;
  const C = -0.5;
  const TARGET_R = 0.90;

  // Initial stability in hours after first review (tuned for multi-day exam prep)
  const INIT_S = {
    1: 0.03,   // ~1.8 min (re-queued within session)
    2: 0.5,    // 30 min
    3: 3.0,    // 3 hours
    4: 12.0    // 12 hours
  };

  // Initial difficulty after first review
  const INIT_D = {
    1: 7.4,
    2: 6.1,
    3: 4.8,
    4: 3.2
  };

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  /**
   * Power-law retrievability R in (0, 1] after elapsedHours since last review.
   * When elapsedHours === stabilityHours, R === 0.90.
   */
  function retrievability(elapsedHours, stabilityHours) {
    if (!stabilityHours || stabilityHours <= 0) return 0;
    const t = Math.max(0, elapsedHours);
    return Math.pow(1 + (F * t) / stabilityHours, C);
  }

  /**
   * Interval in hours until retrievability drops to targetR (default 0.90).
   */
  function nextIntervalHours(stabilityHours, targetR) {
    const r = clamp(targetR || TARGET_R, 0.5, 0.98);
    // Solve (1 + F*t/S)^C = r  =>  t = (S / F) * (r^(1/C) - 1)
    return Math.max(0.02, (stabilityHours / F) * (Math.pow(r, 1 / C) - 1));
  }

  function newCardState() {
    return {
      s: 0,           // stability in hours
      d: 5.0,         // difficulty 1..10
      reps: 0,        // total successful reviews (grade >= 2)
      lapses: 0,      // times graded Again (1)
      streak: 0,      // consecutive clean reviews
      lastMs: 0,      // timestamp of last review
      dueMs: 0,       // timestamp when next due
      dueTurn: 0,     // intra-session turn when eligible again
      relearn: 0,     // >0 means card is in intra-session relearning (needs 2 clean passes)
      lastGrade: 0
    };
  }

  /**
   * Automatically infer FSRS grade (1..4) from learner performance.
   */
  function inferGrade(opts) {
    // opts: { ok, attempts, usedHint, usedExample, revealed, hadNudge, elapsedMs, isMcq }
    if (!opts.ok || opts.revealed) return 1; // Again
    if (opts.attempts > 1 || opts.usedHint || opts.usedExample || opts.hadNudge) return 2; // Hard
    if (!opts.isMcq && typeof opts.elapsedMs === 'number' && opts.elapsedMs > 0 && opts.elapsedMs <= 5500) return 4; // Easy
    return 3; // Good (MCQs cap at Good so fast lucky guesses don't jump to 12h)
  }

  /**
   * Update a single card's SRS state given grade (1..4), current timestamp, current turn,
   * and optional maxHorizonHours (default 120h = 5 days for exam sprint).
   */
  function reviewCard(prevState, grade, nowMs, turn, maxHorizonHours) {
    const g = clamp(Math.round(grade), 1, 4);
    const now = typeof nowMs === 'number' ? nowMs : Date.now();
    const curTurn = typeof turn === 'number' ? turn : 0;
    const maxS = maxHorizonHours || 120;
    const st = Object.assign(newCardState(), prevState || {});

    const isFirst = st.lastMs === 0 || st.s <= 0;

    if (isFirst) {
      st.d = INIT_D[g];
      st.s = INIT_S[g];
      if (g === 1) {
        st.lapses += 1;
        st.streak = 0;
        st.relearn = 2; // must pass twice across spaced turns
        st.dueTurn = curTurn + 2;
      } else if (g === 2) {
        st.reps += 1;
        st.streak = 1;
        st.relearn = 1;
        st.dueTurn = curTurn + 5;
      } else {
        st.reps += 1;
        st.streak = 1;
        st.relearn = 0;
        st.dueTurn = curTurn + (g === 4 ? 14 : 9);
      }
    } else {
      const elapsedH = Math.max(0.01, (now - st.lastMs) / HOUR_MS);
      const R = retrievability(elapsedH, st.s);

      // Update difficulty with mild mean-reversion toward 4.8 (FSRS-4.5 style)
      const deltaD = g === 1 ? 1.15 : g === 2 ? 0.40 : g === 3 ? -0.25 : -0.65;
      const nextD = st.d + deltaD;
      st.d = clamp(0.92 * nextD + 0.08 * 4.8, 1.0, 10.0);

      if (g === 1) {
        // Lapse: sharp stability drop, put into intra-session relearning
        st.lapses += 1;
        st.streak = 0;
        st.s = clamp(Math.min(0.08, st.s * 0.25), 0.025, 0.08);
        st.relearn = 2;
        st.dueTurn = curTurn + 2;
      } else {
        st.reps += 1;
        st.streak += 1;
        if (st.relearn > 0) {
          // Graduating out of intra-session relearn
          st.relearn = Math.max(0, st.relearn - 1);
          if (st.relearn > 0) {
            st.s = g === 2 ? 0.12 : 0.25;
            st.dueTurn = curTurn + (g === 2 ? 3 : 5);
          } else {
            // Graduated! Schedule for short-horizon review
            st.s = g === 2 ? 1.0 : g === 3 ? 3.5 : 8.0;
            st.dueTurn = curTurn + 10;
          }
        } else {
          // FSRS-style multiplicative stability growth (spacing effect: lower R => bigger boost!)
          const dFactor = Math.max(1.05, 11 - st.d);
          const sDamp = Math.pow(Math.max(0.5, st.s), -0.14);
          const rBoost = Math.exp(1.15 * (1 - R)) - 1;
          const hardPen = g === 2 ? 0.55 : 1.0;
          const easyBonus = g === 4 ? 1.40 : 1.0;

          // Guarantee sensible forward growth even on early review (when R is near 1)
          const baseMult = g === 2 ? 1.25 : g === 3 ? 1.95 : 2.65;
          const fsrsGrowth = 1 + 0.22 * dFactor * sDamp * Math.max(0.18, rBoost) * hardPen * easyBonus;
          const mult = Math.max(baseMult * (g === 2 ? 1.0 : (0.78 + 0.04 * dFactor)), fsrsGrowth);

          st.s = clamp(st.s * mult, 0.25, maxS);
          st.dueTurn = curTurn + (g === 2 ? 6 : g === 3 ? 11 : 16);
        }
      }
    }

    st.lastMs = now;
    st.lastGrade = g;
    const ivlH = g === 1 ? 0.025 : nextIntervalHours(st.s, TARGET_R);
    st.dueMs = Math.round(now + ivlH * HOUR_MS);
    return st;
  }

  /**
   * Pick the optimal next card id from `cardIds` using exam-horizon FSRS scheduling.
   *
   * Priority order:
   *  1. Intra-session relearn cards whose `dueTurn <= turn` (never back-to-back if avoidable)
   *  2. Time-overdue cards (`dueMs <= now`) sorted by lowest retrievability R(now) first
   *  3. Interleaved new unseen cards (keeping active learning pool around ~5-6 cards)
   *  4. Proactive exam-prep drill: card with lowest projected R(examTargetMs)
   */
  function pickNextCard(cardIds, store, opts) {
    if (!cardIds || !cardIds.length) return null;
    if (cardIds.length === 1) return cardIds[0];

    const now = (opts && opts.nowMs) || Date.now();
    const turn = (opts && opts.turn) || 0;
    const lastId = (opts && opts.lastId) || null;
    const recentIds = new Set((opts && opts.recentIds) || (lastId ? [lastId] : []));
    const examMs = (opts && opts.examMs) || (now + 72 * HOUR_MS);
    const maxActiveLearning = (opts && opts.maxActiveLearning) || 6;

    const relearnDue = [];
    const overdue = [];
    const unseen = [];
    const upcoming = [];
    let activeLearningCount = 0;

    for (let i = 0; i < cardIds.length; i++) {
      const id = cardIds[i];
      const st = store[id];
      if (!st || !st.lastMs) {
        unseen.push(id);
        continue;
      }
      const elapsedMs = Math.max(0, now - st.lastMs);
      const rNow = retrievability(elapsedMs / HOUR_MS, st.s);
      const rExam = retrievability(Math.max(0, (examMs - st.lastMs) / HOUR_MS), st.s);
      // Only count actively struggling / very fresh cards toward learning cap so new cards never stall
      if (st.relearn > 0 || st.s < 1.0) activeLearningCount++;

      // Ignore intra-session dueTurn if the card was last seen >20 minutes ago (new session / reload)
      const turnReady = (elapsedMs >= 20 * 60 * 1000) || (st.dueTurn <= turn);

      if (st.relearn > 0 && turnReady) {
        relearnDue.push({ id, dueTurn: st.dueTurn, lapses: st.lapses, rNow });
      } else if (st.dueMs <= now && turnReady) {
        overdue.push({ id, rNow, d: st.d, lapses: st.lapses });
      } else {
        upcoming.push({ id, rExam, rNow, dueTurn: st.dueTurn, d: st.d, turnReady });
      }
    }

    const notImmediate = (id) => id !== lastId;
    const notRecent = (id) => !recentIds.has(id);

    // 1. Due relearning cards (spaced by turn; never repeat immediate lastId if other cards exist)
    if (relearnDue.length) {
      relearnDue.sort((a, b) => (a.dueTurn - b.dueTurn) || (b.lapses - a.lapses));
      const pick = relearnDue.find((x) => notImmediate(x.id));
      if (pick) return pick.id;
    }

    // 2. Overdue cards (lowest retrievability first)
    if (overdue.length) {
      overdue.sort((a, b) => (a.rNow - b.rNow) || (b.d - a.d));
      const pick = overdue.find((x) => notRecent(x.id)) || overdue.find((x) => notImmediate(x.id));
      if (pick) return pick.id;
    }

    // 3. Introduce a new unseen card if active learning set isn't overloaded
    if (unseen.length && (activeLearningCount < maxActiveLearning || !upcoming.length)) {
      const pick = unseen.find((id) => notImmediate(id));
      if (pick) return pick;
    }

    // 4. Otherwise drill whichever seen card has the lowest projected retrievability on exam morning
    if (upcoming.length) {
      upcoming.sort((a, b) => {
        const aReady = a.turnReady ? 0 : 1;
        const bReady = b.turnReady ? 0 : 1;
        if (aReady !== bReady) return aReady - bReady;
        return (a.rExam - b.rExam) || (b.d - a.d);
      });
      const pick = upcoming.find((x) => notRecent(x.id)) || upcoming.find((x) => notImmediate(x.id));
      if (pick) return pick.id;
    }

    if (relearnDue.length) return relearnDue[0].id;
    if (overdue.length) return overdue[0].id;
    return unseen[0] || cardIds[0];
  }

  /**
   * Compute exam readiness & mastery breakdown for a list of cardIds.
   */
  function computeStats(cardIds, store, nowMs, examMs) {
    const now = nowMs || Date.now();
    const target = examMs || (now + 72 * HOUR_MS);
    let total = cardIds.length;
    let unseen = 0;
    let mastered = 0;
    let learning = 0;
    let dueNow = 0;
    let sumRExam = 0;

    for (let i = 0; i < total; i++) {
      const st = store[cardIds[i]];
      if (!st || !st.lastMs) {
        unseen++;
        sumRExam += 0;
        continue;
      }
      const rExam = retrievability(Math.max(0, (target - st.lastMs) / HOUR_MS), st.s);
      sumRExam += rExam;
      if (st.relearn > 0 || st.dueMs <= now) dueNow++;
      if (st.relearn === 0 && st.reps >= 1 && rExam >= 0.80) {
        mastered++;
      } else {
        learning++;
      }
    }

    return {
      total,
      unseen,
      learning,
      mastered,
      dueNow,
      readinessPct: total ? Math.round((sumRExam / total) * 100) : 0
    };
  }

  const api = {
    HOUR_MS,
    retrievability,
    nextIntervalHours,
    newCardState,
    inferGrade,
    reviewCard,
    pickNextCard,
    computeStats
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ExamSRS = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
