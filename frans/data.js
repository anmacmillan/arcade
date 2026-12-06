/**
 * ZOUFFF! Mission 10 – 11 – 12 – 13 (L6 Written French Exam Trainer)
 *
 * Curriculum-aligned bank (141 items across M10, M11, M12, M13, Grammaire Mix + Lezen & Schrijven):
 *   M10 — Voilà mon école!        (school, telling time, lire, écrire, -ER / commencer)
 *   M11 — Tu achètes quoi?        (food/shopping, article partitif + pas de, acheter, vouloir, manger, boire, payer)
 *   M12 — Les super vacances!     (travel/holidays, en vs à transport, futur proche, partir)
 *   M13 — Tu es où en classe?     (classroom, 6 place prepositions with SVG, pouvoir, devoir, apprendre, comprendre, il faut)
 *   gram — Grammaire & Werkwoorden Mix (high-yield written exam traps across M10–M13)
 */
(function (root) {
  'use strict';

  const MISSIONS = {
    smart: {
      nl: '🎯 Slimme Mix',
      en: '🎯 Smart Mix',
      sub: {
        nl: 'FSRS-algoritme kiest wat je het snelst dreigt te vergeten voor donderdag',
        en: 'FSRS algorithm prioritises the items closest to being forgotten before Thursday'
      }
    },
    m10: {
      nl: 'M10 · École',
      en: 'M10 · School',
      sub: {
        nl: 'Mission 10 — Voilà mon école! (tijd, school, lire & écrire)',
        en: 'Mission 10 — Voilà mon école! (time, school, lire & écrire)'
      }
    },
    m11: {
      nl: 'M11 · Achats',
      en: 'M11 · Shopping',
      sub: {
        nl: 'Mission 11 — Tu achètes quoi? (voeding, du/de la/des, acheter & vouloir)',
        en: 'Mission 11 — Tu achètes quoi? (food, partitive du/de la/des, acheter & vouloir)'
      }
    },
    m12: {
      nl: 'M12 · Vacances',
      en: 'M12 · Holidays',
      sub: {
        nl: 'Mission 12 — Les super vacances! (vervoer en/à, futur proche & partir)',
        en: 'Mission 12 — Les super vacances! (transport en/à, near future & partir)'
      }
    },
    m13: {
      nl: 'M13 · En classe',
      en: 'M13 · In class',
      sub: {
        nl: 'Mission 13 — Tu es où en classe? (voorzetsels, pouvoir, devoir, apprendre)',
        en: 'Mission 13 — Tu es où en classe? (prepositions, pouvoir, devoir, apprendre)'
      }
    },
    gram: {
      nl: '⚡ Grammaire',
      en: '⚡ Grammar',
      sub: {
        nl: 'Alle struikelblokken van M10–M13: accenten, werkwoorden, lidwoorden & voorzetsels',
        en: 'High-yield M10–M13 written exam traps: accents, verbs, articles & prepositions'
      }
    },
    lezen: {
      nl: '📖 Lezen & Schrijven',
      en: '📖 Reading & Writing',
      sub: {
        nl: 'Begrijpend lezen (4 ZOUFFF!-teksten M10–M13) & korte schrijfoefeningen',
        en: 'Reading comprehension (4 ZOUFFF! M10–M13 passages) & short written sentences'
      }
    }
  };

  const PASSAGES = {
    p_m10: {
      title: { nl: 'M10 · Ma journée à l’école', en: 'M10 · Ma journée à l’école (My school day)' },
      text: 'Salut ! Je m’appelle Lucas. Le matin, notre première leçon commence à huit heures et demie. En classe, nous lisons des textes en néerlandais et nous écrivons des phrases dans notre cahier. À midi, je mange mes tartines avec mes amis. Le soir, je travaille encore vingt minutes sans regarder la télé !'
    },
    p_m11: {
      title: { nl: 'M11 · À la boulangerie', en: 'M11 · À la boulangerie (At the bakery)' },
      text: 'La boulangère : Bonjour ! Tu achètes quoi aujourd’hui ?\nZoé : Bonjour madame ! Je veux une baguette, deux croissants et un petit gâteau au chocolat, s’il vous plaît.\nLa boulangère : Tu veux aussi de la confiture ?\nZoé : Non merci, je n’achète pas de confiture. Ça fait combien ?\nLa boulangère : Ça fait neuf euros. Tu paies à la caisse.'
    },
    p_m12: {
      title: { nl: 'M12 · Une carte postale de vacances', en: 'M12 · Une carte postale de vacances (Holiday postcard)' },
      text: 'Chère Emma,\nOn est partis samedi matin en train ! Ma valise était très lourde. Maintenant nous sommes à la mer. Le matin, nous allons à la plage à pied. Demain, nous allons faire une promenade à vélo. C’est chouette ici !\nBises, Noah'
    },
    p_m13: {
      title: { nl: 'M13 · Dans notre classe', en: 'M13 · Dans notre classe (In our classroom)' },
      text: 'Bienvenue dans ma classe ! Mon banc est devant le tableau, entre Léo et Sofia. Mon cartable est toujours sous mon banc et l’armoire est contre le mur. En classe, il faut écouter et fermer sa trousse pendant la dictée. Aujourd’hui, nous devons apprendre dix nouveaux mots, mais je comprends déjà presque tout !'
    }
  };

  // Helper to build a clean NL -> FR vocabulary typing card
  function voc(id, mission, nlWord, enWord, frAns, opts) {
    const o = opts || {};
    const isNoun = /^(une |un |les |le |la |l')/i.test(frAns);
    const bareStem = frAns.replace(/^(une |un |les |le |la |l')/i, '').trim();
    const hintPrefix = isNoun ? bareStem.slice(0, 2) : frAns.slice(0, 3);
    return {
      id,
      mission,
      kind: 'vocab',
      type: 'type',
      articleCheck: o.articleCheck !== undefined ? o.articleCheck : isNoun,
      tag: {
        nl: `${mission.toUpperCase()} · Vocabulaire`,
        en: `${mission.toUpperCase()} · Vocabulary`
      },
      prompt: {
        nl: `Vertaal naar het Frans: « ${nlWord} »`,
        en: `Translate into French: “${enWord}” (NL: ${nlWord})`
      },
      subPrompt: o.subPrompt || null,
      answer: frAns,
      accept: o.accept || [],
      speak: o.speak || frAns,
      hint: o.hint || {
        nl: isNoun
          ? `Vergeet het lidwoord niet (un / une / le / la / les). Het zelfstandig naamwoord begint met « ${hintPrefix}… ».`
          : `Begint met « ${hintPrefix}… ». Let goed op accenten!`,
        en: isNoun
          ? `Include the French article (un / une / le / la / les). The noun itself starts with “${hintPrefix}…”.`
          : `Starts with “${hintPrefix}…”. Watch French accents!`
      },
      example: o.example || {
        nl: isNoun
          ? 'Voorbeeld: een boek → un livre · een school → une école (schrijf altijd het lidwoord mee).'
          : 'Voorbeeld: werken → travailler · praten → parler (let op hoofdletters/accenten).',
        en: isNoun
          ? 'Example: a book → un livre · a school → une école (always include the article).'
          : 'Example: to work → travailler · to speak → parler (watch accents).'
      },
      work: o.work || {
        nl: `« ${nlWord} » = <strong>${frAns}</strong>.${o.noteNl ? ' ' + o.noteNl : ''}`,
        en: `“${enWord}” (NL: ${nlWord}) = <strong>${frAns}</strong>.${o.noteEn ? ' ' + o.noteEn : ''}`
      }
    };
  }

  // Helper to build a fill-in-the-blank verb/grammar typing card
  function fill(id, mission, tagNl, tagEn, sentenceFr, verbOrCueNl, verbOrCueEn, answer, opts) {
    const o = opts || {};
    return {
      id,
      mission,
      kind: o.kind || 'grammar',
      type: 'type',
      articleCheck: false,
      tag: { nl: `${mission.toUpperCase()} · ${tagNl}`, en: `${mission.toUpperCase()} · ${tagEn}` },
      prompt: { nl: verbOrCueNl, en: verbOrCueEn },
      subPrompt: { nl: sentenceFr, en: sentenceFr },
      answer,
      accept: o.accept || [],
      speak: o.speak || sentenceFr.replace('___', answer),
      hint: o.hint,
      example: o.example,
      work: o.work
    };
  }

  // Helper to build a 4-option multiple choice card
  function mcq(id, mission, tagNl, tagEn, promptNl, promptEn, subFr, choices, answer, opts) {
    const o = opts || {};
    return {
      id,
      mission,
      kind: o.kind || 'grammar',
      type: 'mcq',
      svgKey: o.svgKey || null,
      tag: { nl: `${mission.toUpperCase()} · ${tagNl}`, en: `${mission.toUpperCase()} · ${tagEn}` },
      prompt: { nl: promptNl, en: promptEn },
      subPrompt: subFr ? { nl: subFr, en: subFr } : null,
      choices,
      answer,
      speak: o.speak || (subFr ? subFr.replace('___', answer) : answer),
      hint: o.hint,
      example: o.example,
      work: o.work
    };
  }

  const QUESTIONS = [
    // =========================================================================
    // MISSION 10 — Voilà mon école! (26 cards)
    // =========================================================================
    voc('m10_v01', 'm10', 'een school', 'a school', 'une école', {
      noteNl: 'Vrouwelijk (une) en een accent aigu op de eerste e (é).',
      noteEn: 'Feminine (une) with an acute accent on the first e (é).'
    }),
    voc('m10_v02', 'm10', 'een les', 'a lesson', 'une leçon', {
      noteNl: 'Let op de cédille (ç) voor de o zodat je [s] hoort, niet [k]!',
      noteEn: 'Watch the cedilla (ç) before o so it sounds like [s], not [k]!'
    }),
    voc('m10_v03', 'm10', 'een dag (dagverloop)', 'a day (daytime)', 'une journée', {
      noteNl: 'Vrouwelijk (une) met twee e’s op het einde: -ée.',
      noteEn: 'Feminine (une) ending in -ée.'
    }),
    voc('m10_v04', 'm10', 'de morgen / de ochtend', 'the morning', 'le matin', {
      noteNl: 'Mannelijk: le matin.',
      noteEn: 'Masculine: le matin.'
    }),
    voc('m10_v05', 'm10', 'de avond', 'the evening', 'le soir', {
      noteNl: 'Mannelijk: le soir.',
      noteEn: 'Masculine: le soir.'
    }),
    voc('m10_v06', 'm10', 'de tijd', 'time / the time', 'le temps', {
      noteNl: 'Let op de stille -ps op het einde: le tem-ps!',
      noteEn: 'Watch the silent -ps at the end: le temps!'
    }),
    voc('m10_v07', 'm10', 'een minuut', 'a minute', 'une minute', {
      noteNl: 'Vrouwelijk (une) met één u en een e op het einde.',
      noteEn: 'Feminine (une), single u.'
    }),
    voc('m10_v08', 'm10', 'een seconde', 'a second', 'une seconde', {
      noteNl: 'Vrouwelijk: une seconde.',
      noteEn: 'Feminine: une seconde.'
    }),
    voc('m10_v09', 'm10', 'een woord', 'a word', 'un mot', {
      noteNl: 'Mannelijk (un) met een stille t op het einde.',
      noteEn: 'Masculine (un) with a silent t at the end.'
    }),
    voc('m10_v10', 'm10', 'een zin', 'a sentence', 'une phrase', {
      noteNl: 'Vrouwelijk (une), geschreven met ph- zoals in het Engels.',
      noteEn: 'Feminine (une), spelled with ph-.'
    }),
    voc('m10_v11', 'm10', 'het Nederlands', 'Dutch (language)', 'le néerlandais', {
      noteNl: 'Let op: één é gevolgd door een gewone e (né-er-lan-dais), en zonder hoofdletter in het Frans!',
      noteEn: 'Note: acute é then plain e (néerlandais), and lowercase in French!'
    }),
    voc('m10_v12', 'm10', 'een boterham', 'a slice of bread / sandwich', 'une tartine', {
      noteNl: 'Vrouwelijk: une tartine.',
      noteEn: 'Feminine: une tartine.'
    }),
    voc('m10_v13', 'm10', 'zonder', 'without', 'sans', {
      articleCheck: false,
      noteNl: 'Let op de stille -s op het einde: sans.',
      noteEn: 'Watch the silent -s at the end: sans.'
    }),
    voc('m10_v14', 'm10', 'men', 'one / people (indefinite)', 'on', {
      articleCheck: false,
      noteNl: '« on » krijgt dezelfde werkwoordsvorm als il/elle (bv. on parle, on lit).',
      noteEn: '“on” takes the same verb ending as il/elle (e.g. on parle, on lit).'
    }),
    voc('m10_v15', 'm10', 'werken', 'to work', 'travailler', {
      articleCheck: false,
      noteNl: 'Let op de dubbele l: trava-i-ll-er.',
      noteEn: 'Watch the double l: travailler.'
    }),
    voc('m10_v16', 'm10', 'schrijven', 'to write', 'écrire', {
      articleCheck: false,
      noteNl: 'Begint met é (accent aigu): écrire.',
      noteEn: 'Starts with acute é: écrire.'
    }),
    voc('m10_v17', 'm10', 'om hoe laat?', 'at what time?', 'à quelle heure', {
      articleCheck: false,
      accept: ['à quelle heure?', 'à quelle heure ?'],
      noteNl: 'Accent grave op à, en « heure » is vrouwelijk → quelle (met -lle)!',
      noteEn: 'Grave accent on à, and “heure” is feminine → quelle (-lle)!'
    }),
    voc('m10_v18', 'm10', 'hoe laat is het?', 'what time is it?', 'il est quelle heure', {
      articleCheck: false,
      accept: ['il est quelle heure?', 'il est quelle heure ?', 'quelle heure est-il', 'quelle heure est-il?', 'quelle heure est-il ?'],
      noteNl: 'In ZOUFFF! leer je « Il est quelle heure ? » (of « Quelle heure est-il ? »).',
      noteEn: 'ZOUFFF! teaches “Il est quelle heure ?” (also “Quelle heure est-il ?”).'
    }),
    voc('m10_v19', 'm10', 'het is twee uur', 'it is two o’clock', 'il est deux heures', {
      articleCheck: false,
      accept: ['il est 2 heures'],
      noteNl: 'Meervoud vanaf 2 uur → heureS met een -s!',
      noteEn: 'Plural from 2 o’clock onwards → heures with an -s!'
    }),
    voc('m10_v20', 'm10', 'het is middag (12 uur)', 'it is noon / midday', 'il est midi', {
      articleCheck: false,
      noteNl: 'Zonder « heures »! Je zegt gewoon: Il est midi.',
      noteEn: 'No “heures”! Just say: Il est midi.'
    }),

    // M10 Grammar & verbs (lire, écrire, commencer, -ER)
    fill('m10_g01', 'm10', 'Werkwoord · lire', 'Verb · lire',
      'Je ___ une phrase en classe. (lire)',
      'Vul de juiste vorm van « lire » (lezen) in:',
      'Fill in the present tense of “lire” (to read):',
      'lis', {
        hint: { nl: 'Bij je/tu eindigt « lire » op -s.', en: 'With je/tu, “lire” ends in -s.' },
        example: { nl: 'Voorbeeld: Tu lis un mot. (jij leest)', en: 'Example: Tu lis un mot. (you read)' },
        work: { nl: '<strong>lire</strong>: je <strong>lis</strong>, tu lis, il/elle lit, nous lisons, vous lisez, ils/elles lisent.', en: '<strong>lire</strong>: je <strong>lis</strong>, tu lis, il/elle lit, nous lisons, vous lisez, ils/elles lisent.' }
      }),
    fill('m10_g02', 'm10', 'Werkwoord · lire', 'Verb · lire',
      'Nous ___ le texte en néerlandais. (lire)',
      'Vul de juiste vorm van « lire » in (let op de stam bij nous!):',
      'Fill in “lire” for nous (watch the plural stem!):',
      'lisons', {
        hint: { nl: 'In het meervoud komt er een -s- in de stam: li-s-…', en: 'In the plural, an -s- appears in the stem: lis-…' },
        example: { nl: 'Voorbeeld: Vous lisez une phrase.', en: 'Example: Vous lisez une phrase.' },
        work: { nl: 'Bij nous/vous/ils krijgt <strong>lire</strong> een extra <strong>s</strong>: nous <strong>lisons</strong>, vous lisez, ils lisent.', en: 'In the plural, <strong>lire</strong> adds an <strong>s</strong>: nous <strong>lisons</strong>, vous lisez, ils lisent.' }
      }),
    fill('m10_g03', 'm10', 'Werkwoord · lire', 'Verb · lire',
      'Les élèves ___ un livre. (lire)',
      'Vul de juiste vorm van « lire » in voor « Les élèves » (= ils):',
      'Fill in “lire” for “Les élèves” (= ils):',
      'lisent', {
        hint: { nl: '« Les élèves » = ils/elles → stam « lis- » + -ent.', en: '“Les élèves” = ils/elles → stem “lis-” + -ent.' },
        example: { nl: 'Voorbeeld: Nous lisons un livre.', en: 'Example: Nous lisons un livre.' },
        work: { nl: 'Les élèves = ils → <strong>lisent</strong> (stam lis- + -ent).', en: 'Les élèves = ils → <strong>lisent</strong> (stem lis- + -ent).' }
      }),
    fill('m10_g04', 'm10', 'Werkwoord · écrire', 'Verb · écrire',
      'J’___ un mot dans mon cahier. (écrire)',
      'Vul de juiste vorm van « écrire » (schrijven) in:',
      'Fill in the present tense of “écrire” (to write):',
      'écris', {
        accept: ["j'écris", 'j’écris'],
        speak: "J'écris un mot dans mon cahier.",
        hint: { nl: 'Vergeet het accent op de é niet! Enkelvoud: j’écri-s.', en: 'Don’t forget the acute é! Singular: j’écri-s.' },
        example: { nl: 'Voorbeeld: Elle écrit une lettre.', en: 'Example: Elle écrit une lettre.' },
        work: { nl: '<strong>écrire</strong>: j’<strong>écris</strong>, tu écris, il/elle écrit, nous écrivons, vous écrivez, ils/elles écrivent.', en: '<strong>écrire</strong>: j’<strong>écris</strong>, tu écris, il/elle écrit, nous écrivons, vous écrivez, ils/elles écrivent.' }
      }),
    fill('m10_g05', 'm10', 'Werkwoord · écrire', 'Verb · écrire',
      'Nous ___ des phrases le matin. (écrire)',
      'Vul de juiste vorm van « écrire » in (let op de stam bij nous!):',
      'Fill in “écrire” for nous (watch the plural stem!):',
      'écrivons', {
        hint: { nl: 'In het meervoud verschijnt een -v- in de stam: écriv-…', en: 'In the plural, a -v- appears in the stem: écriv-…' },
        example: { nl: 'Voorbeeld: Vous écrivez un mot.', en: 'Example: Vous écrivez un mot.' },
        work: { nl: 'Meervoud van <strong>écrire</strong> heeft stam <strong>écriv-</strong>: nous <strong>écrivons</strong>, vous écrivez, ils écrivent.', en: 'Plural of <strong>écrire</strong> uses stem <strong>écriv-</strong>: nous <strong>écrivons</strong>, vous écrivez, ils écrivent.' }
      }),
    fill('m10_g06', 'm10', 'Werkwoord · commencer', 'Verb · commencer',
      'Nous ___ la leçon à huit heures. (commencer)',
      'Vul de juiste vorm van « commencer » (beginnen) in — let op de spelling!',
      'Fill in “commencer” (to begin) for nous — watch the spelling!',
      'commençons', {
        hint: { nl: 'Voor een -o- wordt c een ç (cédille) zodat je [s] blijft horen!', en: 'Before -o-, c becomes ç (cedilla) to keep the soft [s] sound!' },
        example: { nl: 'Voorbeeld: une leçon (cédille voor o).', en: 'Example: une leçon (cedilla before o).' },
        work: { nl: 'Bij werkwoorden op -cer schrijf je bij nous een cédille: nous <strong>commençons</strong>.', en: 'Verbs ending in -cer take a cedilla before -ons: nous <strong>commençons</strong>.' }
      }),

    // =========================================================================
    // MISSION 11 — Tu achètes quoi? (26 cards — priority gap!)
    // =========================================================================
    voc('m11_v01', 'm11', 'kopen', 'to buy', 'acheter', {
      articleCheck: false,
      noteNl: 'Infinitief zonder accent (acheter), maar bij je/tu/il/ils komt er een è!',
      noteEn: 'Infinitive has no accent (acheter), but je/tu/il/ils take grave è!'
    }),
    voc('m11_v02', 'm11', 'betalen', 'to pay', 'payer', {
      articleCheck: false,
      noteNl: 'Met een y: payer.',
      noteEn: 'Spelled with y: payer.'
    }),
    voc('m11_v03', 'm11', 'willen', 'to want', 'vouloir', {
      articleCheck: false,
      noteNl: 'Onregelmatig werkwoord: je veux, tu veux, il veut, nous voulons, vous voulez, ils veulent.',
      noteEn: 'Irregular verb: je veux, tu veux, il veut, nous voulons, vous voulez, ils veulent.'
    }),
    voc('m11_v04', 'm11', 'een stokbrood', 'a baguette', 'une baguette', {
      noteNl: 'Vrouwelijk (une) met u na g en dubbele t: ba-gu-e-tte.',
      noteEn: 'Feminine (une), spelled ba-gu-e-tte.'
    }),
    voc('m11_v05', 'm11', 'een fles', 'a bottle', 'une bouteille', {
      noteNl: 'Vrouwelijk (une), let op -eille op het einde: bou-te-ille.',
      noteEn: 'Feminine (une), watch the -eille ending: bouteille.'
    }),
    voc('m11_v06', 'm11', 'de kassa', 'the till / checkout', 'la caisse', {
      noteNl: 'Vrouwelijk (la) met ai en dubbele s: cai-sse.',
      noteEn: 'Feminine (la), ai + double s: caisse.'
    }),
    voc('m11_v07', 'm11', 'de vleeswaren / het beleg', 'cold cuts / charcuterie', 'la charcuterie', {
      noteNl: 'Vrouwelijk: la char-cu-te-rie.',
      noteEn: 'Feminine: la charcuterie.'
    }),
    voc('m11_v08', 'm11', 'de confituur / de jam', 'jam', 'la confiture', {
      noteNl: 'Vrouwelijk (la) met één u (niet zoals in het Nederlands!): con-fi-ture.',
      noteEn: 'Feminine (la), single u (unlike Dutch confituur!): confiture.'
    }),
    voc('m11_v09', 'm11', 'een ijsje', 'an ice cream', 'une glace', {
      noteNl: 'Vrouwelijk: une glace.',
      noteEn: 'Feminine: une glace.'
    }),
    voc('m11_v10', 'm11', 'de soep', 'soup', 'la soupe', {
      noteNl: 'Vrouwelijk (la), met ou en stille e: la soupe.',
      noteEn: 'Feminine (la), ou + silent e: la soupe.'
    }),
    voc('m11_v11', 'm11', 'het vlees', 'meat', 'la viande', {
      noteNl: 'Vrouwelijk in het Frans (la viande), ook al is het « het » vlees in het Nederlands!',
      noteEn: 'Feminine in French (la viande) even though Dutch says “het vlees”!'
    }),
    voc('m11_v12', 'm11', 'een cake / een verjaardagstaart', 'a cake', 'un gâteau', {
      accept: ['une tarte'],
      noteNl: 'Mannelijk (un), let op het hoedje (accent circonflexe) op de â: gâteau!',
      noteEn: 'Masculine (un), watch the circumflex on â: gâteau!'
    }),
    voc('m11_v13', 'm11', 'de chocolade', 'chocolate', 'le chocolat', {
      noteNl: 'Mannelijk (le), eindigt op een stille -t: le chocolat.',
      noteEn: 'Masculine (le), ends in silent -t: le chocolat.'
    }),
    voc('m11_v14', 'm11', 'Hoeveel kost dat? / Hoeveel is het?', 'How much is that?', 'Ça fait combien ?', {
      articleCheck: false,
      accept: ['ça fait combien', 'ça coûte combien', 'ça coûte combien ?', "c'est combien", "c'est combien ?", 'combien ça coûte', 'combien ça coûte ?'],
      noteNl: 'Vergeet de cédille onder de c niet: Ça fait combien ?',
      noteEn: 'Remember the cedilla on Ç: Ça fait combien ?'
    }),

    // M11 Article partitif (du / de la / de l' / des / pas de)
    mcq('m11_g01', 'm11', 'Article partitif', 'Partitive article',
      'Kies het juiste deelaanduidend lidwoord (le pain = mannelijk):',
      'Choose the right partitive article (le pain = masculine):',
      'J’achète ___ pain à la boulangerie.',
      ['du', 'de la', 'de l’', 'des'],
      'du', {
        hint: { nl: 'Mannelijk enkelvoud (le pain) → de + le = du.', en: 'Masculine singular (le pain) → de + le = du.' },
        example: { nl: 'Voorbeeld: le chocolat → du chocolat.', en: 'Example: le chocolat → du chocolat.' },
        work: { nl: '<strong>le pain</strong> is mannelijk enkelvoud → <strong>du pain</strong> (nooit « de le »!).', en: '<strong>le pain</strong> is masculine singular → <strong>du pain</strong> (never “de le”!).' }
      }),
    mcq('m11_g02', 'm11', 'Article partitif', 'Partitive article',
      'Kies het juiste deelaanduidend lidwoord (la confiture = vrouwelijk):',
      'Choose the right partitive article (la confiture = feminine):',
      'Sur ma tartine, je mange ___ confiture.',
      ['du', 'de la', 'de l’', 'des'],
      'de la', {
        hint: { nl: 'Vrouwelijk enkelvoud (la confiture) → de la.', en: 'Feminine singular (la confiture) → de la.' },
        example: { nl: 'Voorbeeld: la soupe → de la soupe.', en: 'Example: la soupe → de la soupe.' },
        work: { nl: '<strong>la confiture</strong> is vrouwelijk enkelvoud → <strong>de la confiture</strong>.', en: '<strong>la confiture</strong> is feminine singular → <strong>de la confiture</strong>.' }
      }),
    mcq('m11_g03', 'm11', 'Article partitif', 'Partitive article',
      'Kies het juiste deelaanduidend lidwoord (eau begint met een klinker!):',
      'Choose the right partitive article (eau starts with a vowel!):',
      'Je bois ___ eau.',
      ['du', 'de la', 'de l’', 'des'],
      'de l’', {
        speak: "Je bois de l'eau.",
        hint: { nl: 'Voor een klinker (a, e, i, o, u) of doffe h gebruik je altijd « de l’ »!', en: 'Before a vowel or silent h, always use “de l’”!' },
        example: { nl: 'Voorbeeld: de l’huile (olie), de l’eau (water).', en: 'Example: de l’huile (oil), de l’eau (water).' },
        work: { nl: '« eau » begint met een klinker → <strong>de l’eau</strong>.', en: '“eau” starts with a vowel → <strong>de l’eau</strong>.' }
      }),
    mcq('m11_g04', 'm11', 'Article partitif', 'Partitive article',
      'Kies het juiste deelaanduidend lidwoord (croissants = meervoud):',
      'Choose the right partitive article (croissants = plural):',
      'Pour la fête, on achète ___ croissants.',
      ['du', 'de la', 'de l’', 'des'],
      'des', {
        hint: { nl: 'Meervoud (croissants met een -s) → altijd « des »!', en: 'Plural (croissants ends in -s) → always “des”!' },
        example: { nl: 'Voorbeeld: des tartines, des glaces.', en: 'Example: des tartines, des glaces.' },
        work: { nl: 'Meervoud (mannelijk én vrouwelijk) → <strong>des croissants</strong>.', en: 'Plural (both masculine & feminine) → <strong>des croissants</strong>.' }
      }),
    mcq('m11_g05', 'm11', 'Partitif + ontkenning', 'Partitive + negation',
      'Opgelet — ontkenning! Kies het juiste woord na « ne … pas »:',
      'Watch out — negation! Choose the right word after “ne … pas”:',
      'Je ne mange pas ___ viande.',
      ['de', 'de la', 'du', 'des'],
      'de', {
        hint: { nl: 'Na « ne … pas » veranderen du, de la en des allemaal in « de » (of d’ voor een klinker)!', en: 'After “ne … pas”, du / de la / des all turn into plain “de” (or d’ before a vowel)!' },
        example: { nl: 'Voorbeeld: Je bois du lait → Je ne bois pas de lait.', en: 'Example: Je bois du lait → Je ne bois pas de lait.' },
        work: { nl: 'Gouden toetsregel: na <strong>ne … pas</strong> wordt du / de la / des altijd <strong>de</strong> → Je ne mange pas <strong>de</strong> viande.', en: 'Golden exam rule: after <strong>ne … pas</strong>, du / de la / des all become <strong>de</strong> → Je ne mange pas <strong>de</strong> viande.' }
      }),
    mcq('m11_g06', 'm11', 'Article partitif', 'Partitive article',
      'Kies het juiste deelaanduidend lidwoord (la viande = vrouwelijk):',
      'Choose the right partitive article (la viande = feminine):',
      'Ma maman achète ___ viande et ___ chocolat.',
      ['de la … du', 'du … de la', 'de la … de la', 'des … du'],
      'de la … du', {
        speak: 'Ma maman achète de la viande et du chocolat.',
        hint: { nl: 'la viande (vrouwelijk → de la) en le chocolat (mannelijk → du).', en: 'la viande (feminine → de la) and le chocolat (masculine → du).' },
        example: { nl: 'Voorbeeld: de la soupe (v) et du pain (m).', en: 'Example: de la soupe (f) et du pain (m).' },
        work: { nl: 'la viande → <strong>de la viande</strong> · le chocolat → <strong>du chocolat</strong>.', en: 'la viande → <strong>de la viande</strong> · le chocolat → <strong>du chocolat</strong>.' }
      }),

    // M11 Verbs (acheter, vouloir, manger, boire, payer)
    fill('m11_g07', 'm11', 'Werkwoord · acheter', 'Verb · acheter',
      'Tu ___ une baguette à la boulangerie. (acheter)',
      'Vul de juiste vorm van « acheter » in (let op het accent!):',
      'Fill in “acheter” (to buy) for tu (watch the accent!):',
      'achètes', {
        hint: { nl: 'Bij je/tu/il/ils krijgt de eerste e een accent grave (è): tu achè-tes!', en: 'With je/tu/il/ils, the first e gets a grave accent (è): tu achètes!' },
        example: { nl: 'Voorbeeld: J’achète une glace. (accent grave op è)', en: 'Example: J’achète une glace. (grave accent on è)' },
        work: { nl: '<strong>acheter</strong> (schoen-werkwoord): j’achète, tu <strong>achètes</strong>, il achète, nous achetons (géén accent!), vous achetez (géén accent!), ils achètent.', en: '<strong>acheter</strong> (boot verb): j’achète, tu <strong>achètes</strong>, il achète, nous achetons (no accent!), vous achetez (no accent!), ils achètent.' }
      }),
    fill('m11_g08', 'm11', 'Werkwoord · acheter', 'Verb · acheter',
      'Nous ___ un gâteau pour la fête. (acheter)',
      'Vul de juiste vorm van « acheter » in voor « Nous » (wel of geen accent?):',
      'Fill in “acheter” for “Nous” (accent or no accent?):',
      'achetons', {
        hint: { nl: 'Bij nous en vous staat er GÉÉN accent op de e!', en: 'With nous and vous, there is NO accent on the e!' },
        example: { nl: 'Voorbeeld: Vous achetez du pain. (geen accent)', en: 'Example: Vous achetez du pain. (no accent)' },
        work: { nl: 'Buiten de « schoen » (nous/vous) verdwijnt het accent: nous <strong>achetons</strong>.', en: 'Outside the “boot” (nous/vous), the accent disappears: nous <strong>achetons</strong>.' }
      }),
    fill('m11_g09', 'm11', 'Werkwoord · acheter', 'Verb · acheter',
      'Ils ___ des boissons au magasin. (acheter)',
      'Vul de juiste vorm van « acheter » in voor « Ils »:',
      'Fill in “acheter” for “Ils”:',
      'achètent', {
        hint: { nl: '« Ils » zit wél in de schoen → accent grave op è + -ent!', en: '“Ils” is inside the boot → grave è + -ent!' },
        example: { nl: 'Voorbeeld: Il achète un croissant.', en: 'Example: Il achète un croissant.' },
        work: { nl: 'Ils <strong>achètent</strong> (accent grave è + uitgang -ent).', en: 'Ils <strong>achètent</strong> (grave è + ending -ent).' }
      }),
    fill('m11_g10', 'm11', 'Werkwoord · vouloir', 'Verb · vouloir',
      'Je ___ une glace à la vanille. (vouloir)',
      'Vul de juiste vorm van « vouloir » (willen) in:',
      'Fill in “vouloir” (to want) for je:',
      'veux', {
        hint: { nl: 'vouloir volgt het patroon x – x – t in het enkelvoud!', en: 'vouloir follows the x – x – t pattern in the singular!' },
        example: { nl: 'Voorbeeld: Il veut du chocolat.', en: 'Example: Il veut du chocolat.' },
        work: { nl: '<strong>vouloir</strong>: je <strong>veux</strong>, tu veux, il/elle veut, nous voulons, vous voulez, ils/elles veulent.', en: '<strong>vouloir</strong>: je <strong>veux</strong>, tu veux, il/elle veut, nous voulons, vous voulez, ils/elles veulent.' }
      }),
    fill('m11_g11', 'm11', 'Werkwoord · manger', 'Verb · manger',
      'Nous ___ de la soupe ce soir. (manger)',
      'Vul de juiste vorm van « manger » in — let op de extra letter bij nous!',
      'Fill in “manger” for nous — watch the extra letter!',
      'mangeons', {
        hint: { nl: 'Werkwoorden op -ger houden een extra -e- voor -ons zodat de g zacht blijft!', en: 'Verbs ending in -ger keep an extra -e- before -ons to keep the g soft!' },
        example: { nl: 'Voorbeeld: nous voyageons (met -eons).', en: 'Example: nous voyageons (with -eons).' },
        work: { nl: 'Zonder e zou je « mangons » [g] zeggen → dus nous <strong>mangeons</strong>!', en: 'Without e it would be a hard g → so nous <strong>mangeons</strong>!' }
      }),
    fill('m11_g12', 'm11', 'Werkwoord · boire', 'Verb · boire',
      'Nous ___ de l’eau après le sport. (boire)',
      'Vul de juiste vorm van « boire » (drinken) in voor « Nous »:',
      'Fill in “boire” (to drink) for “Nous”:',
      'buvons', {
        hint: { nl: 'Bij nous en vous verandert de stam van « boire » in buv-!', en: 'For nous and vous, the stem of “boire” changes to buv-!' },
        example: { nl: 'Voorbeeld: Je bois du jus · Vous buvez de l’eau.', en: 'Example: Je bois du jus · Vous buvez de l’eau.' },
        work: { nl: '<strong>boire</strong>: je bois, tu bois, il boit, nous <strong>buvons</strong>, vous buvez, ils boivent.', en: '<strong>boire</strong>: je bois, tu bois, il boit, nous <strong>buvons</strong>, vous buvez, ils boivent.' }
      }),
    fill('m11_g13', 'm11', 'Werkwoord · payer', 'Verb · payer',
      'Je ___ huit euros à la caisse. (payer)',
      'Vul de juiste vorm van « payer » (betalen) in voor « Je »:',
      'Fill in “payer” (to pay) for “Je”:',
      'paie', {
        accept: ['paye'],
        hint: { nl: 'Bij payer mag zowel -i- als -y- in het enkelvoud: je paie (of je paye).', en: 'With payer, both -i- and -y- are valid in the singular: je paie (or je paye).' },
        example: { nl: 'Voorbeeld: Nous payons à la caisse (altijd met y bij nous/vous).', en: 'Example: Nous payons à la caisse (always y for nous/vous).' },
        work: { nl: '<strong>payer</strong>: je <strong>paie</strong> (of <strong>paye</strong>), tu paies/payes, il paie/paye, nous payons, vous payez, ils paient/payent.', en: '<strong>payer</strong>: je <strong>paie</strong> (or <strong>paye</strong>), tu paies/payes, il paie/paye, nous payons, vous payez, ils paient/payent.' }
      }),

    // =========================================================================
    // MISSION 12 — Les super vacances! (24 cards)
    // =========================================================================
    voc('m12_v01', 'm12', 'de vakantie', 'the holidays', 'les vacances', {
      noteNl: 'In het Frans altijd meervoud: les vacanceS!',
      noteEn: 'Always plural in French: les vacances!'
    }),
    voc('m12_v02', 'm12', 'een vliegtuig', 'an aeroplane', 'un avion', {
      noteNl: 'Mannelijk: un avion.',
      noteEn: 'Masculine: un avion.'
    }),
    voc('m12_v03', 'm12', 'met het vliegtuig', 'by plane', 'en avion', {
      articleCheck: false,
      noteNl: 'Je zit IN het vliegtuig → en avion (zonder lidwoord!).',
      noteEn: 'You sit INSIDE a plane → en avion (no article!).'
    }),
    voc('m12_v04', 'm12', 'een boot', 'a boat', 'un bateau', {
      noteNl: 'Mannelijk (un), eindigt op -eau.',
      noteEn: 'Masculine (un), ends in -eau.'
    }),
    voc('m12_v05', 'm12', 'met de boot', 'by boat', 'en bateau', {
      articleCheck: false,
      noteNl: 'en bateau (geen lidwoord!).',
      noteEn: 'en bateau (no article!).'
    }),
    voc('m12_v06', 'm12', 'een trein', 'a train', 'un train', {
      noteNl: 'Mannelijk (un), met ai: un train.',
      noteEn: 'Masculine (un), spelled with ai: un train.'
    }),
    voc('m12_v07', 'm12', 'een auto', 'a car', 'une voiture', {
      noteNl: 'Vrouwelijk: une voiture.',
      noteEn: 'Feminine: une voiture.'
    }),
    voc('m12_v08', 'm12', 'met de fiets', 'by bike', 'à vélo', {
      articleCheck: false,
      noteNl: 'Je zit OP een fiets (niet erin) → à vélo (met accent grave op à én accent aigu op é!).',
      noteEn: 'You ride ON a bike (not inside) → à vélo (grave à + acute é!).'
    }),
    voc('m12_v09', 'm12', 'te voet', 'on foot', 'à pied', {
      articleCheck: false,
      noteNl: 'Accent grave op à, en « pied » is enkelvoud met stille -d: à pied!',
      noteEn: 'Grave à, and “pied” is singular with silent -d: à pied!'
    }),
    voc('m12_v10', 'm12', 'het strand', 'the beach', 'la plage', {
      noteNl: 'Vrouwelijk: la plage.',
      noteEn: 'Feminine: la plage.'
    }),
    voc('m12_v11', 'm12', 'de berg / de bergen', 'the mountain(s)', 'la montagne', {
      noteNl: 'Vrouwelijk: la monta-gne (gn klinkt als nj).',
      noteEn: 'Feminine: la montagne.'
    }),
    voc('m12_v12', 'm12', 'een koffer', 'a suitcase', 'une valise', {
      noteNl: 'Vrouwelijk: une valise.',
      noteEn: 'Feminine: une valise.'
    }),
    voc('m12_v13', 'm12', 'het is tof! / wat leuk!', 'it’s great / cool!', 'C’est chouette !', {
      articleCheck: false,
      accept: ['c’est chouette', "c'est chouette", "c'est chouette!", 'c est chouette'],
      noteNl: 'Let op dubbele t: chou-e-tte.',
      noteEn: 'Watch the double t: chouette.'
    }),
    voc('m12_v14', 'm12', 'het is interessant!', 'it’s interesting!', 'C’est intéressant !', {
      articleCheck: false,
      accept: ['c’est intéressant', "c'est intéressant", "c'est intéressant!"],
      noteNl: 'Accent aigu op de tweede e (inté-) en dubbele s (-ssant)!',
      noteEn: 'Acute accent on the second e (inté-) and double s (-ssant)!'
    }),

    // M12 Transport prepositions (en vs à)
    mcq('m12_g01', 'm12', 'Vervoer · en / à', 'Transport · en / à',
      'Kies het juiste voorzetsel voor dit vervoermiddel:',
      'Choose the right preposition for this mode of transport:',
      'Nous allons en France ___ train.',
      ['en', 'à', 'au', 'dans'],
      'en', {
        hint: { nl: 'Zit je IN het vervoermiddel (trein, auto, boot, vliegtuig)? Dan gebruik je « en ».', en: 'Are you INSIDE the vehicle (train, car, boat, plane)? Use “en”.' },
        example: { nl: 'Voorbeeld: en voiture, en avion, en bateau.', en: 'Example: en voiture, en avion, en bateau.' },
        work: { nl: 'Je zit IN de trein → <strong>en train</strong>.', en: 'You sit INSIDE the train → <strong>en train</strong>.' }
      }),
    mcq('m12_g02', 'm12', 'Vervoer · en / à', 'Transport · en / à',
      'Kies het juiste voorzetsel voor dit vervoermiddel (ZOUFFF!-regel):',
      'Choose the right preposition for this mode of transport (ZOUFFF! rule):',
      'Je vais à l’école ___ vélo.',
      ['à', 'dans', 'au', 'sur'],
      'à', {
        hint: { nl: 'Fiets en te voet zijn de twee klassieke uitzonderingen met « à »!', en: 'Bike and on foot are the two classic exceptions with “à”!' },
        example: { nl: 'Voorbeeld: à pied (te voet), à vélo (met de fiets).', en: 'Example: à pied (on foot), à vélo (by bike).' },
        work: { nl: 'Je zit OP de fiets → <strong>à vélo</strong> (en <strong>à pied</strong>).', en: 'You ride ON a bike → <strong>à vélo</strong> (and <strong>à pied</strong>).' }
      }),
    mcq('m12_g03', 'm12', 'Vervoer · en / à', 'Transport · en / à',
      'Kies het juiste paar voorzetsels:',
      'Choose the right pair of prepositions:',
      'On va à la mer ___ voiture, puis à la plage ___ pied.',
      ['en … à', 'à … en', 'en … en', 'à … à'],
      'en … à', {
        speak: 'On va à la mer en voiture, puis à la plage à pied.',
        hint: { nl: 'IN de auto = en voiture · te voet = à pied.', en: 'INSIDE the car = en voiture · on foot = à pied.' },
        example: { nl: 'Voorbeeld: en bateau, à vélo.', en: 'Example: en bateau, à vélo.' },
        work: { nl: '<strong>en voiture</strong> (erin) en <strong>à pied</strong> (te voet).', en: '<strong>en voiture</strong> (inside) and <strong>à pied</strong> (on foot).' }
      }),

    // M12 Futur proche & partir / voyager
    fill('m12_g04', 'm12', 'Futur proche', 'Near future',
      'Demain, je ___ partir en vacances ! (aller + partir)',
      'Vul de juiste vorm van « aller » in voor de futur proche:',
      'Fill in the right form of “aller” for the near future:',
      'vais', {
        hint: { nl: 'Futur proche = vorm van « aller » + infinitief. Wat is « je + aller »?', en: 'Near future = form of “aller” + infinitive. What is “je + aller”?' },
        example: { nl: 'Voorbeeld: Tu vas voyager en train.', en: 'Example: Tu vas voyager en train.' },
        work: { nl: '<strong>aller</strong>: je <strong>vais</strong>, tu vas, il/elle va, nous allons, vous allez, ils/elles vont. Dus: je <strong>vais</strong> partir.', en: '<strong>aller</strong>: je <strong>vais</strong>, tu vas, il/elle va, nous allons, vous allez, ils/elles vont. So: je <strong>vais</strong> partir.' }
      }),
    fill('m12_g05', 'm12', 'Futur proche', 'Near future',
      'Nous ___ visiter Paris cet été. (futur proche)',
      'Vul de juiste vorm van « aller » in voor « Nous »:',
      'Fill in the right form of “aller” for “Nous”:',
      'allons', {
        hint: { nl: 'Nous + aller = nous all-…', en: 'Nous + aller = nous all-…' },
        example: { nl: 'Voorbeeld: Vous allez partir demain.', en: 'Example: Vous allez partir demain.' },
        work: { nl: 'Nous <strong>allons</strong> + infinitief (visiter) = wij gaan bezoeken.', en: 'Nous <strong>allons</strong> + infinitive (visiter) = we are going to visit.' }
      }),
    fill('m12_g06', 'm12', 'Futur proche', 'Near future',
      'Mes cousins ___ partir à la montagne. (futur proche)',
      'Vul de juiste vorm van « aller » in voor « Mes cousins » (= ils):',
      'Fill in “aller” for “Mes cousins” (= ils):',
      'vont', {
        hint: { nl: 'Ils/elles + aller is kort en begint met v-: ils v…', en: 'Ils/elles + aller is short and starts with v-: ils v…' },
        example: { nl: 'Voorbeeld: Elles vont manger une glace.', en: 'Example: Elles vont manger une glace.' },
        work: { nl: 'Mes cousins (= ils) <strong>vont</strong> partir = mijn neven gaan vertrekken.', en: 'Mes cousins (= ils) <strong>vont</strong> partir = my cousins are going to leave.' }
      }),
    fill('m12_g07', 'm12', 'Werkwoord · partir', 'Verb · partir',
      'Je ___ en avion demain matin. (partir)',
      'Vul de juiste vorm van « partir » (vertrekken) in voor « Je »:',
      'Fill in “partir” (to leave) for “Je”:',
      'pars', {
        hint: { nl: 'In het enkelvoud valt de -t weg! Je par-s, tu par-s, il par-t.', en: 'In the singular, the -t drops from the stem! Je pars, tu pars, il part.' },
        example: { nl: 'Voorbeeld: Il part à la mer.', en: 'Example: Il part à la mer.' },
        work: { nl: '<strong>partir</strong>: je <strong>pars</strong>, tu pars, il/elle part, nous partons, vous partez, ils/elles partent.', en: '<strong>partir</strong>: je <strong>pars</strong>, tu pars, il/elle part, nous partons, vous partez, ils/elles partent.' }
      }),
    fill('m12_g08', 'm12', 'Werkwoord · partir', 'Verb · partir',
      'Nous ___ en vacances samedi ! (partir)',
      'Vul de juiste vorm van « partir » in voor « Nous »:',
      'Fill in “partir” for “Nous”:',
      'partons', {
        hint: { nl: 'In het meervoud komt de -t terug: part-ons!', en: 'In the plural, the -t returns: part-ons!' },
        example: { nl: 'Voorbeeld: Vous partez en train.', en: 'Example: Vous partez en train.' },
        work: { nl: 'Meervoud van <strong>partir</strong> heeft stam <strong>part-</strong>: nous <strong>partons</strong>, vous partez, ils partent.', en: 'Plural of <strong>partir</strong> uses stem <strong>part-</strong>: nous <strong>partons</strong>, vous partez, ils partent.' }
      }),
    fill('m12_g09', 'm12', 'Werkwoord · voyager', 'Verb · voyager',
      'Nous ___ en bateau cette année. (voyager)',
      'Vul de juiste vorm van « voyager » (reizen) in — let op de spelling bij nous!',
      'Fill in “voyager” (to travel) for nous — watch the spelling!',
      'voyageons', {
        hint: { nl: 'Net als « manger » eindigt « voyager » op -ger → vergeet de extra -e- voor -ons niet!', en: 'Just like “manger”, “voyager” ends in -ger → keep the extra -e- before -ons!' },
        example: { nl: 'Voorbeeld: nous mangeons.', en: 'Example: nous mangeons.' },
        work: { nl: 'Werkwoord op -ger → nous <strong>voyageons</strong> (met -eons).', en: '-ger verb → nous <strong>voyageons</strong> (with -eons).' }
      }),
    mcq('m12_g10', 'm12', 'Futur proche', 'Near future',
      'Welke zin is een juiste « futur proche » (nabije toekomst)?',
      'Which sentence is a correct “futur proche” (near future)?',
      null,
      ['Tu vas prendre le train.', 'Tu vas prends le train.', 'Tu allez prendre le train.', 'Tu prendre vas le train.'],
      'Tu vas prendre le train.', {
        hint: { nl: 'Na « aller » staat altijd het HELE werkwoord (de infinitief)!', en: 'After “aller”, the second verb ALWAYS stays in the infinitive!' },
        example: { nl: 'Voorbeeld: Je vais lire (niet: je vais lis).', en: 'Example: Je vais lire (not: je vais lis).' },
        work: { nl: 'Alleen <strong>aller</strong> wordt vervoegd (tu vas); het tweede werkwoord blijft infinitief (<strong>prendre</strong>).', en: 'Only <strong>aller</strong> is conjugated (tu vas); the second verb stays infinitive (<strong>prendre</strong>).' }
      }),

    // =========================================================================
    // MISSION 13 — Tu es où en classe? (26 cards)
    // =========================================================================
    voc('m13_v01', 'm13', 'een jaar (duur)', 'a year (duration)', 'une année', {
      noteNl: 'Vrouwelijk (une) met dubbele n en -ée: une a-nn-ée.',
      noteEn: 'Feminine (une) with double n and -ée: une année.'
    }),
    voc('m13_v02', 'm13', 'vandaag', 'today', "aujourd'hui", {
      articleCheck: false,
      accept: ['aujourd’hui'],
      noteNl: 'Vergeet de apostrof én de h niet: au-jour-d’hui!',
      noteEn: 'Watch the apostrophe and silent h: aujourd’hui!'
    }),
    voc('m13_v03', 'm13', 'morgen', 'tomorrow', 'demain', {
      articleCheck: false,
      noteNl: 'Kort woord zonder accenten: demain.',
      noteEn: 'No accents: demain.'
    }),
    voc('m13_v04', 'm13', 'al / reeds', 'already', 'déjà', {
      articleCheck: false,
      noteNl: 'TWEE accenten! Eerst accent aigu (é), dan accent grave (à): déjà!',
      noteEn: 'TWO accents! First acute (é), then grave (à): déjà!'
    }),
    voc('m13_v05', 'm13', 'onmiddellijk / meteen', 'immediately / right away', 'tout de suite', {
      articleCheck: false,
      noteNl: 'Drie losse woorden: tout de suite.',
      noteEn: 'Three separate words: tout de suite.'
    }),
    voc('m13_v06', 'm13', 'een huiswerk', 'a piece of homework', 'un devoir', {
      noteNl: 'Mannelijk: un devoir (en als werkwoord betekent « devoir » = moeten).',
      noteEn: 'Masculine: un devoir (as a verb, “devoir” means must / have to).'
    }),
    voc('m13_v07', 'm13', 'leren', 'to learn', 'apprendre', {
      articleCheck: false,
      noteNl: 'Let op dubbele p: a-pp-rendre (vervoegd zoals prendre!).',
      noteEn: 'Watch the double p: apprendre (conjugated like prendre!).'
    }),
    voc('m13_v08', 'm13', 'begrijpen', 'to understand', 'comprendre', {
      articleCheck: false,
      noteNl: 'com- + prendre (vervoegd zoals prendre!).',
      noteEn: 'com- + prendre (conjugated like prendre!).'
    }),
    voc('m13_v09', 'm13', 'tellen', 'to count', 'compter', {
      articleCheck: false,
      noteNl: 'Let op de stille -p- in het midden: com-p-ter!',
      noteEn: 'Watch the silent -p- in the middle: compter!'
    }),
    voc('m13_v10', 'm13', 'sluiten / dichtdoen', 'to close', 'fermer', {
      articleCheck: false,
      noteNl: 'Regelmatig -ER werkwoord: fermer.',
      noteEn: 'Regular -ER verb: fermer.'
    }),
    voc('m13_v11', 'm13', 'kunnen / mogen', 'can / to be able to', 'pouvoir', {
      articleCheck: false,
      noteNl: 'Onregelmatig: je peux, tu peux, il peut, nous pouvons, vous pouvez, ils peuvent.',
      noteEn: 'Irregular: je peux, tu peux, il peut, nous pouvons, vous pouvez, ils peuvent.'
    }),
    voc('m13_v12', 'm13', 'men moet / het is nodig', 'one must / it is necessary', 'il faut', {
      articleCheck: false,
      noteNl: 'Altijd gevolgd door een infinitief, bv. Il faut étudier! (Let op -aut.)',
      noteEn: 'Always followed by an infinitive, e.g. Il faut étudier! (Watch -aut.)'
    }),

    // M13 Visual SVG Classroom Prepositions (6 cards)
    {
      id: 'm13_p01', mission: 'm13', kind: 'prep', type: 'type', svgKey: 'sur', articleCheck: false,
      tag: { nl: 'M13 · Voorzetsel (tekening)', en: 'M13 · Preposition (diagram)' },
      prompt: { nl: 'Kijk naar de tekening. Waar ligt het boek? Vul één Frans voorzetsel in:', en: 'Look at the picture. Where is the book? Type one French preposition:' },
      subPrompt: { nl: 'Le livre est ___ le banc.', en: 'Le livre est ___ le banc.' },
      answer: 'sur', accept: [], speak: 'Le livre est sur le banc.',
      hint: { nl: '« op » in het Frans (3 letters, begint met s-).', en: '“on / on top of” in French (3 letters, starts with s-).' },
      example: { nl: 'Voorbeeld: La trousse est sur la table.', en: 'Example: La trousse est sur la table.' },
      work: { nl: '<strong>sur</strong> = op. Le livre est <strong>sur</strong> le banc.', en: '<strong>sur</strong> = on. Le livre est <strong>sur</strong> le banc.' }
    },
    {
      id: 'm13_p02', mission: 'm13', kind: 'prep', type: 'type', svgKey: 'sous', articleCheck: false,
      tag: { nl: 'M13 · Voorzetsel (tekening)', en: 'M13 · Preposition (diagram)' },
      prompt: { nl: 'Kijk naar de tekening. Waar staat de boekentas? Vul één Frans voorzetsel in:', en: 'Look at the picture. Where is the school bag? Type one French preposition:' },
      subPrompt: { nl: 'Le cartable est ___ le banc.', en: 'Le cartable est ___ le banc.' },
      answer: 'sous', accept: [], speak: 'Le cartable est sous le banc.',
      hint: { nl: '« onder » in het Frans (4 letters, begint met s- en eindigt op stille -s).', en: '“under” in French (4 letters, starts with s- and ends in silent -s).' },
      example: { nl: 'Voorbeeld: Le chat est sous la chaise.', en: 'Example: Le chat est sous la chaise.' },
      work: { nl: '<strong>sous</strong> = onder. Le cartable est <strong>sous</strong> le banc.', en: '<strong>sous</strong> = under. Le cartable est <strong>sous</strong> le banc.' }
    },
    {
      id: 'm13_p03', mission: 'm13', kind: 'prep', type: 'type', svgKey: 'devant', articleCheck: false,
      tag: { nl: 'M13 · Voorzetsel (tekening)', en: 'M13 · Preposition (diagram)' },
      prompt: { nl: 'Kijk naar de tekening. Waar staat de leerling ten opzichte van het bord?', en: 'Look at the picture. Where is the pupil relative to the board?' },
      subPrompt: { nl: 'L’élève est ___ le tableau.', en: 'L’élève est ___ le tableau.' },
      answer: 'devant', accept: [], speak: "L'élève est devant le tableau.",
      hint: { nl: '« voor » (plaats) in het Frans: de-vant.', en: '“in front of” in French: de-vant.' },
      example: { nl: 'Voorbeeld: Le professeur est devant la classe.', en: 'Example: Le professeur est devant la classe.' },
      work: { nl: '<strong>devant</strong> = voor (plaats). L’élève est <strong>devant</strong> le tableau.', en: '<strong>devant</strong> = in front of. L’élève est <strong>devant</strong> le tableau.' }
    },
    {
      id: 'm13_p04', mission: 'm13', kind: 'prep', type: 'type', svgKey: 'derriere', articleCheck: false,
      tag: { nl: 'M13 · Voorzetsel (tekening)', en: 'M13 · Preposition (diagram)' },
      prompt: { nl: 'Kijk naar de tekening. Waar zit de kat ten opzichte van de stoel? (Let op het accent!)', en: 'Look at the picture. Where is the cat relative to the chair? (Watch the accent!)' },
      subPrompt: { nl: 'Le chat est ___ la chaise.', en: 'Le chat est ___ la chaise.' },
      answer: 'derrière', accept: [], speak: 'Le chat est derrière la chaise.',
      hint: { nl: '« achter » in het Frans — dubbele r én accent grave op è: de-rr-i-è-re!', en: '“behind” in French — double r and grave accent è: derrière!' },
      example: { nl: 'Voorbeeld: Le banc est derrière la porte.', en: 'Example: Le banc est derrière la porte.' },
      work: { nl: '<strong>derrière</strong> = achter (dubbele r + accent grave è!).', en: '<strong>derrière</strong> = behind (double r + grave accent è!).' }
    },
    {
      id: 'm13_p05', mission: 'm13', kind: 'prep', type: 'type', svgKey: 'entre', articleCheck: false,
      tag: { nl: 'M13 · Voorzetsel (tekening)', en: 'M13 · Preposition (diagram)' },
      prompt: { nl: 'Kijk naar de tekening. Waar ligt de pen ten opzichte van de twee boeken?', en: 'Look at the picture. Where is the pen relative to the two books?' },
      subPrompt: { nl: 'Le stylo est ___ les deux livres.', en: 'Le stylo est ___ les deux livres.' },
      answer: 'entre', accept: [], speak: 'Le stylo est entre les deux livres.',
      hint: { nl: '« tussen » in het Frans (5 letters, begint met e-).', en: '“between” in French (5 letters, starts with e-).' },
      example: { nl: 'Voorbeeld: Clara est assise entre Léo et Emma.', en: 'Example: Clara sits between Léo and Emma.' },
      work: { nl: '<strong>entre</strong> = tussen. Le stylo est <strong>entre</strong> les deux livres.', en: '<strong>entre</strong> = between. Le stylo est <strong>entre</strong> les deux livres.' }
    },
    {
      id: 'm13_p06', mission: 'm13', kind: 'prep', type: 'type', svgKey: 'contre', articleCheck: false,
      tag: { nl: 'M13 · Voorzetsel (tekening)', en: 'M13 · Preposition (diagram)' },
      prompt: { nl: 'Kijk naar de tekening. Hoe staat de kast tegen de muur?', en: 'Look at the picture. How is the cupboard positioned against the wall?' },
      subPrompt: { nl: 'L’armoire est ___ le mur.', en: 'L’armoire est ___ le mur.' },
      answer: 'contre', accept: [], speak: "L'armoire est contre le mur.",
      hint: { nl: '« tegen » in het Frans (begint met con-).', en: '“against” in French (starts with con-).' },
      example: { nl: 'Voorbeeld: Le vélo est contre le mur.', en: 'Example: Le vélo est contre le mur.' },
      work: { nl: '<strong>contre</strong> = tegen. L’armoire est <strong>contre</strong> le mur.', en: '<strong>contre</strong> = against. L’armoire est <strong>contre</strong> le mur.' }
    },

    // M13 Irregular verbs (pouvoir, devoir, apprendre, comprendre, il faut)
    fill('m13_g01', 'm13', 'Werkwoord · pouvoir', 'Verb · pouvoir',
      'Je ___ fermer la fenêtre ? (pouvoir)',
      'Vul de juiste vorm van « pouvoir » (kunnen/mogen) in:',
      'Fill in “pouvoir” (can / may) for je:',
      'peux', {
        hint: { nl: 'pouvoir heeft x – x – t in het enkelvoud (net als vouloir!).', en: 'pouvoir takes x – x – t in the singular (just like vouloir!).' },
        example: { nl: 'Voorbeeld: Tu peux lire la phrase.', en: 'Example: Tu peux lire la phrase.' },
        work: { nl: '<strong>pouvoir</strong>: je <strong>peux</strong>, tu peux, il/elle peut, nous pouvons, vous pouvez, ils/elles peuvent.', en: '<strong>pouvoir</strong>: je <strong>peux</strong>, tu peux, il/elle peut, nous pouvons, vous pouvez, ils/elles peuvent.' }
      }),
    fill('m13_g02', 'm13', 'Werkwoord · pouvoir', 'Verb · pouvoir',
      'Ils ___ compter jusqu’à cent. (pouvoir)',
      'Vul de juiste vorm van « pouvoir » in voor « Ils »:',
      'Fill in “pouvoir” for “Ils”:',
      'peuvent', {
        hint: { nl: 'Bij ils/elles wordt de stam peuv- + -ent!', en: 'With ils/elles, the stem is peuv- + -ent!' },
        example: { nl: 'Voorbeeld: Nous pouvons travailler ensemble.', en: 'Example: Nous pouvons travailler ensemble.' },
        work: { nl: 'Ils <strong>peuvent</strong> (let op: nous pouvons met ou, maar ils <strong>peuvent</strong> met eu!).', en: 'Ils <strong>peuvent</strong> (note: nous pouvons with ou, but ils <strong>peuvent</strong> with eu!).' }
      }),
    fill('m13_g03', 'm13', 'Werkwoord · devoir', 'Verb · devoir',
      'Tu ___ faire tes devoirs aujourd’hui. (devoir)',
      'Vul de juiste vorm van « devoir » (moeten) in voor « Tu »:',
      'Fill in “devoir” (must / have to) for “Tu”:',
      'dois', {
        hint: { nl: 'Enkelvoud van devoir: je dois, tu doi-s, il doit.', en: 'Singular of devoir: je dois, tu dois, il doit.' },
        example: { nl: 'Voorbeeld: Elle doit étudier.', en: 'Example: Elle doit étudier.' },
        work: { nl: '<strong>devoir</strong>: je dois, tu <strong>dois</strong>, il/elle doit, nous devons, vous devez, ils/elles doivent.', en: '<strong>devoir</strong>: je dois, tu <strong>dois</strong>, il/elle doit, nous devons, vous devez, ils/elles doivent.' }
      }),
    fill('m13_g04', 'm13', 'Werkwoord · devoir', 'Verb · devoir',
      'Nous ___ apprendre le vocabulaire. (devoir)',
      'Vul de juiste vorm van « devoir » in voor « Nous »:',
      'Fill in “devoir” for “Nous”:',
      'devons', {
        hint: { nl: 'Bij nous en vous is de stam kort: dev- (géén oi!).', en: 'With nous and vous, the stem is short: dev- (no oi!).' },
        example: { nl: 'Voorbeeld: Vous devez écouter.', en: 'Example: Vous devez écouter.' },
        work: { nl: 'Nous <strong>devons</strong>, vous devez — maar ils <strong>doivent</strong> (met oi)!', en: 'Nous <strong>devons</strong>, vous devez — but ils <strong>doivent</strong> (with oi)!' }
      }),
    fill('m13_g05', 'm13', 'Werkwoord · devoir', 'Verb · devoir',
      'Les enfants ___ rentrer tout de suite. (devoir)',
      'Vul de juiste vorm van « devoir » in voor « Les enfants » (= ils):',
      'Fill in “devoir” for “Les enfants” (= ils):',
      'doivent', {
        hint: { nl: '« Les enfants » = ils → stam doiv- + -ent.', en: '“Les enfants” = ils → stem doiv- + -ent.' },
        example: { nl: 'Voorbeeld: Je dois rentrer.', en: 'Example: Je dois rentrer.' },
        work: { nl: 'Les enfants (= ils) <strong>doivent</strong>.', en: 'Les enfants (= ils) <strong>doivent</strong>.' }
      }),
    fill('m13_g06', 'm13', 'Werkwoord · apprendre', 'Verb · apprendre',
      'J’___ les mots de la mission 13. (apprendre)',
      'Vul de juiste vorm van « apprendre » (leren) in voor « J’ »:',
      'Fill in “apprendre” (to learn) for “J’”:',
      'apprends', {
        accept: ["j'apprends", 'j’apprends'],
        speak: "J'apprends les mots de la mission 13.",
        hint: { nl: 'Vervoegd zoals « prendre » → de -d blijft staan: j’appren-ds!', en: 'Conjugated like “prendre” → keep the -d: j’apprends!' },
        example: { nl: 'Voorbeeld: Il apprend vite (zonder extra t!).', en: 'Example: Il apprend vite (no extra t!).' },
        work: { nl: '<strong>apprendre</strong>: j’<strong>apprends</strong>, tu apprends, il apprend, nous apprenons, vous apprenez, ils apprennent.', en: '<strong>apprendre</strong>: j’<strong>apprends</strong>, tu apprends, il apprend, nous apprenons, vous apprenez, ils apprennent.' }
      }),
    fill('m13_g07', 'm13', 'Werkwoord · comprendre', 'Verb · comprendre',
      'Nous ___ très bien la leçon. (comprendre)',
      'Vul de juiste vorm van « comprendre » (begrijpen) in voor « Nous »:',
      'Fill in “comprendre” (to understand) for “Nous”:',
      'comprenons', {
        hint: { nl: 'In het meervoud valt de -d weg! En bij nous/vous staat er maar ÉÉN n: compren-ons.', en: 'In the plural, the -d drops! And nous/vous have only ONE n: comprenons.' },
        example: { nl: 'Voorbeeld: Vous apprenez le français (één n).', en: 'Example: Vous apprenez le français (one n).' },
        work: { nl: 'Geen d in het meervoud, en één n bij nous/vous: nous <strong>comprenons</strong>.', en: 'No d in the plural, single n for nous/vous: nous <strong>comprenons</strong>.' }
      }),
    fill('m13_g08', 'm13', 'Werkwoord · comprendre', 'Verb · comprendre',
      'Elles ___ déjà tout ! (comprendre)',
      'Vul de juiste vorm van « comprendre » in voor « Elles » (let op dubbele n!):',
      'Fill in “comprendre” for “Elles” (watch the double n!):',
      'comprennent', {
        hint: { nl: 'Bij ils/elles verdubbelt de n (net als prennent / apprennent): compre-nn-ent!', en: 'With ils/elles, the n doubles (like prennent / apprennent): comprennent!' },
        example: { nl: 'Voorbeeld: Ils apprennent les mots (dubbele n!).', en: 'Example: Ils apprennent les mots (double n!).' },
        work: { nl: 'Bij ils/elles altijd dubbele n: elles <strong>comprennent</strong> (en ils apprennent).', en: 'With ils/elles always double n: elles <strong>comprennent</strong> (and ils apprennent).' }
      }),

    // =========================================================================
    // TAB 5: ⚡ Grammaire & Werkwoorden Mix (20 high-yield exam traps)
    // =========================================================================
    fill('gr_01', 'gram', 'Accent-valstrik · acheter', 'Accent trap · acheter',
      'J’___ deux croissants et une baguette. (acheter)',
      'Schrijf de juiste vorm van « acheter » (accent grave op è!):',
      'Type the right form of “acheter” (grave accent on è!):',
      'achète', {
        accept: ["j'achète", 'j’achète'],
        speak: "J'achète deux croissants et une baguette.",
        hint: { nl: 'Enkelvoud van acheter = in de schoen → accent grave è!', en: 'Singular of acheter = inside the boot → grave accent è!' },
        example: { nl: 'Voorbeeld: Tu achètes du pain.', en: 'Example: Tu achètes du pain.' },
        work: { nl: 'J’<strong>achète</strong> (accent grave è), maar nous achetons / vous achetez (géén accent).' , en: 'J’<strong>achète</strong> (grave è), vs nous achetons / vous achetez (no accent).' }
      }),
    fill('gr_02', 'gram', 'Cédille-valstrik · commencer', 'Cedilla trap · commencer',
      'Nous ___ les examens lundi matin. (commencer)',
      'Vul « commencer » in voor « Nous » (vergeet de ç niet!):',
      'Fill in “commencer” for “Nous” (don’t forget ç!):',
      'commençons', {
        hint: { nl: 'c + o klinkt als [k], dus voor -ons schrijf je ç!', en: 'c + o sounds like [k], so before -ons write ç!' },
        example: { nl: 'Voorbeeld: une leçon.', en: 'Example: une leçon.' },
        work: { nl: 'Nous <strong>commençons</strong> (ç voor o).' , en: 'Nous <strong>commençons</strong> (ç before o).' }
      }),
    fill('gr_03', 'gram', 'Stam-valstrik · lire', 'Stem trap · lire',
      'Vous ___ la question deux fois. (lire)',
      'Vul « lire » in voor « Vous »:',
      'Fill in “lire” for “Vous”:',
      'lisez', {
        hint: { nl: 'Meervoud van lire heeft stam lis- + -ez.', en: 'Plural of lire has stem lis- + -ez.' },
        example: { nl: 'Voorbeeld: Nous lisons.', en: 'Example: Nous lisons.' },
        work: { nl: 'Vous <strong>lisez</strong> (stam lis-).' , en: 'Vous <strong>lisez</strong> (stem lis-).' }
      }),
    fill('gr_04', 'gram', 'Stam-valstrik · écrire', 'Stem trap · écrire',
      'Ils ___ la réponse sans faute. (écrire)',
      'Vul « écrire » in voor « Ils » (let op de é én de v!):',
      'Fill in “écrire” for “Ils” (watch both é and v!):',
      'écrivent', {
        hint: { nl: 'Begint met é, meervoudsstam is écriv- + -ent.', en: 'Starts with é, plural stem is écriv- + -ent.' },
        example: { nl: 'Voorbeeld: Nous écrivons.', en: 'Example: Nous écrivons.' },
        work: { nl: 'Ils <strong>écrivent</strong> (é + v + -ent).' , en: 'Ils <strong>écrivent</strong> (é + v + -ent).' }
      }),
    fill('gr_05', 'gram', 'Modaal · vouloir', 'Modal · vouloir',
      'Elles ___ partir à la mer. (vouloir)',
      'Vul « vouloir » in voor « Elles »:',
      'Fill in “vouloir” for “Elles”:',
      'veulent', {
        hint: { nl: 'Let op de klankverandering bij ils/elles: voul- wordt veul- + -ent!', en: 'Watch the vowel shift with ils/elles: voul- becomes veul- + -ent!' },
        example: { nl: 'Voorbeeld: Ils peuvent (pouv- → peuv-).', en: 'Example: Ils peuvent (pouv- → peuv-).' },
        work: { nl: 'Nous voulons / vous voulez, maar ils/elles <strong>veulent</strong>!' , en: 'Nous voulons / vous voulez, but ils/elles <strong>veulent</strong>!' }
      }),
    fill('gr_06', 'gram', 'Modaal · pouvoir', 'Modal · pouvoir',
      'Il ___ répondre tout de suite. (pouvoir)',
      'Vul « pouvoir » in voor « Il » (let op de eindletter!):',
      'Fill in “pouvoir” for “Il” (watch the final letter!):',
      'peut', {
        hint: { nl: 'x – x – t! Je peux, tu peux, il peu-…', en: 'x – x – t! Je peux, tu peux, il peu-…' },
        example: { nl: 'Voorbeeld: Il veut (vouloir).', en: 'Example: Il veut (vouloir).' },
        work: { nl: 'Enkelvoud van pouvoir: je peux, tu peux, il/elle <strong>peut</strong>.' , en: 'Singular of pouvoir: je peux, tu peux, il/elle <strong>peut</strong>.' }
      }),
    fill('gr_07', 'gram', 'Modaal · devoir', 'Modal · devoir',
      'Je ___ relire mon cahier. (devoir)',
      'Vul « devoir » in voor « Je »:',
      'Fill in “devoir” for “Je”:',
      'dois', {
        hint: { nl: 's – s – t: je doi-s, tu doi-s, il doi-t.', en: 's – s – t: je dois, tu dois, il doit.' },
        example: { nl: 'Voorbeeld: Il doit travailler.', en: 'Example: Il doit travailler.' },
        work: { nl: 'Je <strong>dois</strong> (met -s).' , en: 'Je <strong>dois</strong> (with -s).' }
      }),
    fill('gr_08', 'gram', 'Dubbele n · apprendre', 'Double n · apprendre',
      'Ils ___ le vocabulaire ensemble. (apprendre)',
      'Vul « apprendre » in voor « Ils » (let op de dubbele p én dubbele n!):',
      'Fill in “apprendre” for “Ils” (watch double p AND double n!):',
      'apprennent', {
        hint: { nl: 'Geen -d in het meervoud, en dubbele n bij ils/elles!', en: 'No -d in the plural, and double n with ils/elles!' },
        example: { nl: 'Voorbeeld: Elles comprennent.', en: 'Example: Elles comprennent.' },
        work: { nl: 'Ils <strong>apprennent</strong> (a-pp-re-nn-ent).' , en: 'Ils <strong>apprennent</strong> (a-pp-re-nn-ent).' }
      }),
    fill('gr_09', 'gram', 'Stam-valstrik · apprendre', 'Stem trap · apprendre',
      'Il ___ vite en classe. (apprendre)',
      'Vul « apprendre » in voor « Il » (komt er een -t achter de d?):',
      'Fill in “apprendre” for “Il” (does a -t follow the d?):',
      'apprend', {
        hint: { nl: 'Na een stam op -d komt bij il/elle NOOIT een extra -t!', en: 'After a stem ending in -d, il/elle NEVER adds an extra -t!' },
        example: { nl: 'Voorbeeld: Elle comprend (geen t!).', en: 'Example: Elle comprend (no t!).' },
        work: { nl: 'Il <strong>apprend</strong> (eindigt gewoon op -d, géén -dt!).' , en: 'Il <strong>apprend</strong> (ends in plain -d, never -dt!).' }
      }),
    fill('gr_10', 'gram', 'Werkwoord · boire', 'Verb · boire',
      'Les enfants ___ du chocolat chaud. (boire)',
      'Vul « boire » in voor « Les enfants » (= ils):',
      'Fill in “boire” for “Les enfants” (= ils):',
      'boivent', {
        hint: { nl: 'Bij ils/elles krijgt boire stam boiv- + -ent (niet buvent!).', en: 'With ils/elles, boire takes stem boiv- + -ent (not buvent!).' },
        example: { nl: 'Voorbeeld: Nous buvons, maar ils boivent.', en: 'Example: Nous buvons, but ils boivent.' },
        work: { nl: '<strong>boire</strong> heeft 3 stammen: boi- (je/tu/il), buv- (nous/vous), boiv- (ils/elles) → <strong>boivent</strong>.' , en: '<strong>boire</strong> has 3 stems: boi- (je/tu/il), buv- (nous/vous), boiv- (ils/elles) → <strong>boivent</strong>.' }
      }),
    fill('gr_11', 'gram', 'Werkwoord · partir', 'Verb · partir',
      'Elles ___ en vacances en train. (partir)',
      'Vul « partir » in voor « Elles »:',
      'Fill in “partir” for “Elles”:',
      'partent', {
        hint: { nl: 'In het meervoud is de -t weer terug: part- + -ent.', en: 'In the plural, the -t is back: part- + -ent.' },
        example: { nl: 'Voorbeeld: Nous partons demain.', en: 'Example: Nous partons demain.' },
        work: { nl: 'Elles <strong>partent</strong> (stam part- + -ent).' , en: 'Elles <strong>partent</strong> (stem part- + -ent).' }
      }),
    fill('gr_12', 'gram', 'Spelling · -ger', 'Spelling · -ger',
      'Nous ___ nos tartines à midi. (manger)',
      'Vul « manger » in voor « Nous »:',
      'Fill in “manger” for “Nous”:',
      'mangeons', {
        hint: { nl: 'Vergeet de extra -e- niet voor -ons!', en: 'Don’t forget the extra -e- before -ons!' },
        example: { nl: 'Voorbeeld: nous voyageons.', en: 'Example: nous voyageons.' },
        work: { nl: 'Nous <strong>mangeons</strong> (extra e om de g zacht te houden).' , en: 'Nous <strong>mangeons</strong> (extra e keeps the g soft).' }
      }),
    mcq('gr_13', 'gram', 'Partitif · ontkenning', 'Partitive · negation',
      'Kies de juiste ontkenning van « J’achète des bonbons »:',
      'Choose the right negative of “J’achète des bonbons”:',
      'Non, je n’achète pas ___ bonbons.',
      ['de', 'des', 'du', 'les'],
      'de', {
        hint: { nl: 'Na « ne … pas » wordt du / de la / des altijd « de »!', en: 'After “ne … pas”, du / de la / des always becomes “de”!' },
        example: { nl: 'Voorbeeld: Je ne mange pas de soupe.', en: 'Example: Je ne mange pas de soupe.' },
        work: { nl: 'Na <strong>pas</strong> altijd <strong>de</strong> → je n’achète pas <strong>de</strong> bonbons.' , en: 'After <strong>pas</strong> always <strong>de</strong> → je n’achète pas <strong>de</strong> bonbons.' }
      }),
    mcq('gr_14', 'gram', 'Partitif · klinker', 'Partitive · vowel',
      'Kies het juiste woord na ontkenning voor een klinker (eau):',
      'Choose the right word after negation before a vowel (eau):',
      'Il n’y a plus ___ eau dans la bouteille.',
      ['d’', 'de l’', 'du', 'de la'],
      'd’', {
        hint: { nl: 'Ontkenning → « de », en voor de klinker e van « eau » wordt « de » → « d’ »!', en: 'Negation → “de”, and before the vowel e of “eau”, “de” becomes “d’”!' },
        example: { nl: 'Voorbeeld: pas d’amis, plus d’eau.', en: 'Example: pas d’amis, plus d’eau.' },
        work: { nl: 'Ontkenning (ne … plus) + klinker → <strong>d’eau</strong> (niet « de l’eau »!).' , en: 'Negation (ne … plus) + vowel → <strong>d’eau</strong> (not “de l’eau”!).' }
      }),
    mcq('gr_15', 'gram', 'Il faut + infinitief', 'Il faut + infinitive',
      'Kies de juiste vorm na « Il faut »:',
      'Choose the right verb form after “Il faut”:',
      'Pour réussir, il faut ___ chaque jour.',
      ['travailler', 'travaille', 'travaillons', 'travailles'],
      'travailler', {
        hint: { nl: 'Na « il faut » staat altijd het hele werkwoord (de infinitief)!', en: 'After “il faut”, ALWAYS use the infinitive!' },
        example: { nl: 'Voorbeeld: Il faut lire · Il faut écrire.', en: 'Example: Il faut lire · Il faut écrire.' },
        work: { nl: '<strong>Il faut + infinitief</strong> → il faut <strong>travailler</strong>.' , en: '<strong>Il faut + infinitive</strong> → il faut <strong>travailler</strong>.' }
      }),
    mcq('gr_16', 'gram', 'Tijd · uren', 'Time · hours',
      'Welke zin is foutloos geschreven?',
      'Which sentence has zero spelling errors?',
      null,
      ['Il est trois heures.', 'Il est trois heure.', 'Il est troi heures.', 'Ils est trois heures.'],
      'Il est trois heures.', {
        hint: { nl: 'Altijd « Il est … » (enkelvoud), en vanaf 2 uur krijgt « heures » een -s!', en: 'Always “Il est …” (singular), and from 2 onwards “heures” takes an -s!' },
        example: { nl: 'Voorbeeld: Il est deux heures. · Il est une heure.', en: 'Example: Il est deux heures. · Il est une heure.' },
        work: { nl: '<strong>Il est trois heures.</strong> (Il est + trois + heureS).' , en: '<strong>Il est trois heures.</strong> (Il est + trois + heureS).' }
      }),
    mcq('gr_17', 'gram', 'Vervoer · en / à', 'Transport · en / à',
      'Welk vervoermiddel krijgt « à » in plaats van « en »?',
      'Which mode of transport takes “à” instead of “en”?',
      'Je vais chez ma grand-mère ___ …',
      ['à vélo', 'à avion', 'à voiture', 'à train'],
      'à vélo', {
        speak: 'Je vais chez ma grand-mère à vélo.',
        hint: { nl: 'Je zit OP een fiets → à vélo. In een vliegtuig/auto/trein → en!', en: 'You sit ON a bike → à vélo. Inside a plane/car/train → en!' },
        example: { nl: 'Voorbeeld: en avion, en voiture, en train, maar à vélo / à pied.', en: 'Example: en avion, en voiture, en train, but à vélo / à pied.' },
        work: { nl: '<strong>à vélo</strong> (en à pied). Alle andere krijgen <strong>en</strong>.' , en: '<strong>à vélo</strong> (and à pied). The others take <strong>en</strong>.' }
      }),
    mcq('gr_18', 'gram', 'Geslacht · le / la', 'Gender · le / la',
      'Opgelet — deze woorden zijn VROUWELIJK in het Frans, ook al zeg je « het » in het Nederlands!',
      'Watch out — which pair is FEMININE (la / une) in French?',
      null,
      ['la viande · la plage', 'le viande · le plage', 'la chocolat · la pain', 'le tartine · le bouteille'],
      'la viande · la plage', {
        hint: { nl: 'la viande (het vlees) en la plage (het strand) zijn allebei vrouwelijk!', en: 'la viande (meat) and la plage (beach) are both feminine!' },
        example: { nl: 'Voorbeeld: une tartine, une bouteille, la confiture, la soupe.', en: 'Example: une tartine, une bouteille, la confiture, la soupe.' },
        work: { nl: '<strong>la viande</strong> en <strong>la plage</strong> zijn vrouwelijk (le chocolat en le pain zijn mannelijk).' , en: '<strong>la viande</strong> and <strong>la plage</strong> are feminine (le chocolat and le pain are masculine).' }
      }),
    fill('gr_19', 'gram', 'Futur proche · vraag', 'Near future · question',
      'Vous ___ partir en avion ou en train ? (aller)',
      'Vul « aller » in voor « Vous » in deze futur proche:',
      'Fill in “aller” for “Vous” in this near-future question:',
      'allez', {
        hint: { nl: 'Vous + aller = vous all-ez.', en: 'Vous + aller = vous allez.' },
        example: { nl: 'Voorbeeld: Nous allons partir demain.', en: 'Example: Nous allons partir demain.' },
        work: { nl: 'Vous <strong>allez</strong> partir = gaan jullie vertrekken?' , en: 'Vous <strong>allez</strong> partir = are you going to leave?' }
      }),
    mcq('gr_20', 'gram', 'Voorzetsels · tegenstelling', 'Prepositions · opposites',
      'Welk paar zijn echte tegenstellingen in de klas?',
      'Which pair are true opposites in the classroom?',
      null,
      ['devant ↔ derrière', 'sur ↔ entre', 'contre ↔ sous', 'devant ↔ contre'],
      'devant ↔ derrière', {
        hint: { nl: 'voor ↔ achter (en op ↔ onder = sur ↔ sous).', en: 'in front of ↔ behind (and on ↔ under = sur ↔ sous).' },
        example: { nl: 'Voorbeeld: sur (op) ↔ sous (onder).', en: 'Example: sur (on) ↔ sous (under).' },
        work: { nl: '<strong>devant</strong> (voor) ↔ <strong>derrière</strong> (achter).' , en: '<strong>devant</strong> (in front of) ↔ <strong>derrière</strong> (behind).' }
      }),

    // =========================================================================
    // TAB 6: 📖 Lezen & Schrijven (4 ZOUFFF! M10-M13 passages, 18 cards)
    // =========================================================================
    // Passage 1: M10 — Ma journée à l'école
    {
      id: 'ls_01', mission: 'lezen', kind: 'read', type: 'mcq', passageKey: 'p_m10',
      tag: { nl: 'M10 · Begrijpend lezen', en: 'M10 · Reading comprehension' },
      prompt: { nl: 'Om hoe laat begint de eerste les van Lucas?', en: 'What time does Lucas’s first lesson start?' },
      subPrompt: null,
      choices: ['Om 8u30 (huit heures et demie)', 'Om 8u00 (huit heures)', 'Om 12u00 (midi)', 'Om 9u30 (neuf heures et demie)'],
      answer: 'Om 8u30 (huit heures et demie)',
      speak: 'Notre première leçon commence à huit heures et demie.',
      hint: { nl: 'Zoek « notre première leçon commence à… » in de tekst.', en: 'Look for “notre première leçon commence à…” in the text.' },
      example: { nl: 'Voorbeeld: « et demie » betekent « en een half » (bv. 8u30).', en: 'Example: “et demie” means “half past” (e.g. 8:30).' },
      work: { nl: 'In de tekst staat: « notre première leçon commence à <strong>huit heures et demie</strong> » = <strong>8u30</strong>.', en: 'The text says: “notre première leçon commence à <strong>huit heures et demie</strong>” = <strong>8:30</strong>.' }
    },
    {
      id: 'ls_02', mission: 'lezen', kind: 'read', type: 'mcq', passageKey: 'p_m10',
      tag: { nl: 'M10 · Begrijpend lezen', en: 'M10 · Reading comprehension' },
      prompt: { nl: 'Waar of niet waar? Lucas kijkt ’s avonds televisie terwijl hij werkt.', en: 'True or false? Lucas watches TV in the evening while working.' },
      subPrompt: null,
      choices: ['Niet waar — hij werkt zonder tv te kijken', 'Waar — hij kijkt twintig minuten tv', 'Waar — hij werkt alleen ’s morgens', 'Niet waar — hij werkt nooit ’s avonds'],
      answer: 'Niet waar — hij werkt zonder tv te kijken',
      speak: 'Le soir, je travaille encore vingt minutes sans regarder la télé.',
      hint: { nl: 'Wat betekent het woord « sans » in de laatste zin?', en: 'What does the word “sans” mean in the last sentence?' },
      example: { nl: 'Voorbeeld: sans = zonder (M10 vocabulaire!).', en: 'Example: sans = without (M10 vocabulary!).' },
      work: { nl: '« je travaille encore vingt minutes <strong>sans</strong> regarder la télé » → <strong>zonder</strong> tv te kijken (Niet waar).', en: '“je travaille encore vingt minutes <strong>sans</strong> regarder la télé” → <strong>without</strong> watching TV (False).' }
    },
    {
      id: 'ls_03', mission: 'lezen', kind: 'read', type: 'mcq', passageKey: 'p_m10',
      tag: { nl: 'M10 · Begrijpend lezen', en: 'M10 · Reading comprehension' },
      prompt: { nl: 'Wat doet Lucas in de klas tijdens de les?', en: 'What does Lucas do in class during the lesson?' },
      subPrompt: null,
      choices: ['Hij leest Nederlandse teksten en schrijft zinnen', 'Hij eet zijn boterhammen in de klas', 'Hij kijkt televisie met zijn vrienden', 'Hij praat alleen over zijn vakantie'],
      answer: 'Hij leest Nederlandse teksten en schrijft zinnen',
      speak: 'Nous lisons des textes en néerlandais et nous écrivons des phrases dans notre cahier.',
      hint: { nl: 'Kijk naar de twee werkwoorden: « nous lisons » en « nous écrivons ».', en: 'Look at the two verbs: “nous lisons” and “nous écrivons”.' },
      example: { nl: 'Voorbeeld: lire = lezen · écrire = schrijven · une phrase = een zin.', en: 'Example: lire = to read · écrire = to write · une phrase = a sentence.' },
      work: { nl: '« nous <strong>lisons</strong> des textes en <strong>néerlandais</strong> et nous <strong>écrivons</strong> des <strong>phrases</strong> » = Nederlandse teksten lezen en zinnen schrijven.', en: '“nous <strong>lisons</strong> des textes en <strong>néerlandais</strong> et nous <strong>écrivons</strong> des <strong>phrases</strong>” = reading Dutch texts and writing sentences.' }
    },
    {
      id: 'ls_04', mission: 'lezen', kind: 'write', type: 'type', passageKey: 'p_m10', articleCheck: false,
      tag: { nl: 'M10 · Schrijfoefening', en: 'M10 · Short writing' },
      prompt: { nl: 'Schrijf het ontbrekende woord om de zin te vertalen: « ’s Middags (om 12u) eet ik mijn boterhammen. »', en: 'Complete the French sentence: “At noon, I eat my sandwiches.”' },
      subPrompt: { nl: 'À ___, je mange mes tartines.', en: 'À ___, je mange mes tartines.' },
      answer: 'midi', accept: ['douze heures', '12 heures'],
      speak: 'À midi, je mange mes tartines.',
      hint: { nl: 'Zoek het woord voor 12 uur / middag in de tekst van Lucas.', en: 'Find the word for noon / midday in Lucas’s text.' },
      example: { nl: 'Voorbeeld: Il est midi = Het is twaalf uur (middag).', en: 'Example: Il est midi = It is noon.' },
      work: { nl: '<strong>À midi</strong> = om twaalf uur / ’s middags.', en: '<strong>À midi</strong> = at noon.' }
    },
    {
      id: 'ls_05', mission: 'lezen', kind: 'write', type: 'type', passageKey: 'p_m10', articleCheck: false,
      tag: { nl: 'M10 · Schrijfoefening', en: 'M10 · Short writing' },
      prompt: { nl: 'Vul het werkwoord « werken » in voor « Nous » (« Wij werken twintig minuten »):', en: 'Fill in “to work” for “Nous” (“We work for twenty minutes”):' },
      subPrompt: { nl: 'Nous ___ vingt minutes.', en: 'Nous ___ vingt minutes.' },
      answer: 'travaillons', accept: [],
      speak: 'Nous travaillons vingt minutes.',
      hint: { nl: 'travailler is een regelmatig -ER werkwoord → stam travaill- + -ons.', en: 'travailler is a regular -ER verb → stem travaill- + -ons.' },
      example: { nl: 'Voorbeeld: parler → nous parlons.', en: 'Example: parler → nous parlons.' },
      work: { nl: 'travailler → nous <strong>travaillons</strong> (let op de dubbele l!).', en: 'travailler → nous <strong>travaillons</strong> (watch the double l!).' }
    },

    // Passage 2: M11 — À la boulangerie
    {
      id: 'ls_06', mission: 'lezen', kind: 'read', type: 'mcq', passageKey: 'p_m11',
      tag: { nl: 'M11 · Begrijpend lezen', en: 'M11 · Reading comprehension' },
      prompt: { nl: 'Wat koopt Zoé NIET bij de bakker?', en: 'What does Zoé NOT buy at the bakery?' },
      subPrompt: null,
      choices: ['Confituur (de la confiture)', 'Een stokbrood (une baguette)', 'Twee croissants', 'Een chocoladetaartje (un petit gâteau au chocolat)'],
      answer: 'Confituur (de la confiture)',
      speak: "Non merci, je n'achète pas de confiture.",
      hint: { nl: 'Zoek de ontkenning « je n’achète pas de… » in de dialoog.', en: 'Find the negative “je n’achète pas de…” in the dialogue.' },
      example: { nl: 'Voorbeeld: ne … pas = niet.', en: 'Example: ne … pas = not.' },
      work: { nl: 'Zoé zegt: « Non merci, je n’achète <strong>pas de confiture</strong>. »', en: 'Zoé says: “Non merci, je n’achète <strong>pas de confiture</strong>.”' }
    },
    {
      id: 'ls_07', mission: 'lezen', kind: 'read', type: 'mcq', passageKey: 'p_m11',
      tag: { nl: 'M11 · Begrijpend lezen', en: 'M11 · Reading comprehension' },
      prompt: { nl: 'Hoeveel kost alles samen en waar moet Zoé betalen?', en: 'How much is the total and where does Zoé pay?' },
      subPrompt: null,
      choices: ['9 euro, aan de kassa', '8 euro, aan de kassa', '9 euro, buiten de winkel', '10 euro, aan de bakster'],
      answer: '9 euro, aan de kassa',
      speak: 'Ça fait neuf euros. Tu paies à la caisse.',
      hint: { nl: 'Lees de laatste regel van de bakster (« Ça fait… » en « à la… »).', en: 'Read the baker’s last line (“Ça fait…” and “à la…”).' },
      example: { nl: 'Voorbeeld: la caisse = de kassa.', en: 'Example: la caisse = the till / checkout.' },
      work: { nl: '« Ça fait <strong>neuf euros</strong>. Tu paies <strong>à la caisse</strong>. » = 9 euro, aan de kassa.', en: '“Ça fait <strong>neuf euros</strong>. Tu paies <strong>à la caisse</strong>.” = 9 euros, at the till.' }
    },
    {
      id: 'ls_08', mission: 'lezen', kind: 'read', type: 'mcq', passageKey: 'p_m11',
      tag: { nl: 'M11 · Begrijpend lezen', en: 'M11 · Reading comprehension' },
      prompt: { nl: 'Hoeveel stuks koopt Zoé in totaal bij de bakker?', en: 'How many individual items does Zoé buy in total?' },
      subPrompt: null,
      choices: ['4 stuks (1 stokbrood + 2 croissants + 1 taartje)', '3 stuks (1 stokbrood + 1 croissant + 1 taartje)', '5 stuks (inclusief confituur)', '2 stuks (alleen croissants)'],
      answer: '4 stuks (1 stokbrood + 2 croissants + 1 taartje)',
      speak: 'Je veux une baguette, deux croissants et un petit gâteau au chocolat.',
      hint: { nl: 'Tel zorgvuldig: une (1) + deux (2) + un (1)!', en: 'Count carefully: une (1) + deux (2) + un (1)!' },
      example: { nl: 'Voorbeeld: 1 + 2 + 1 = 4.', en: 'Example: 1 + 2 + 1 = 4.' },
      work: { nl: '<strong>une</strong> baguette (1) + <strong>deux</strong> croissants (2) + <strong>un</strong> petit gâteau (1) = <strong>4 stuks</strong>.', en: '<strong>une</strong> baguette (1) + <strong>deux</strong> croissants (2) + <strong>un</strong> petit gâteau (1) = <strong>4 items</strong>.' }
    },
    {
      id: 'ls_09', mission: 'lezen', kind: 'write', type: 'type', passageKey: 'p_m11', articleCheck: false,
      tag: { nl: 'M11 · Schrijfoefening', en: 'M11 · Short writing' },
      prompt: { nl: 'Vul de ontkenning aan zoals Zoé in de dialoog (« Ik koop geen chocolade »):', en: 'Complete the negative shopping sentence (“I am not buying chocolate”):' },
      subPrompt: { nl: 'Je n’achète pas ___ chocolat.', en: 'Je n’achète pas ___ chocolat.' },
      answer: 'de', accept: ['pas de chocolat'],
      speak: "Je n'achète pas de chocolat.",
      hint: { nl: 'Na « ne … pas » verandert het partitief (du / de la / des) in één kort woordje (behalve na être)!', en: 'After “ne … pas”, partitive du / de la / des changes to one short word (except after être)!' },
      example: { nl: 'Voorbeeld uit de tekst: je n’achète pas de confiture.', en: 'Example from the text: je n’achète pas de confiture.' },
      work: { nl: 'Na <strong>ne … pas</strong> wordt du / de la / des (behalve na être) <strong>de</strong> → Je n’achète pas <strong>de</strong> chocolat.', en: 'After <strong>ne … pas</strong>, partitive du / de la / des (except after être) becomes <strong>de</strong> → Je n’achète pas <strong>de</strong> chocolat.' }
    },
    {
      id: 'ls_10', mission: 'lezen', kind: 'write', type: 'type', passageKey: 'p_m11', articleCheck: false,
      tag: { nl: 'M11 · Schrijfoefening', en: 'M11 · Short writing' },
      prompt: { nl: 'Jij bent in de winkel en vraagt wat het kost. Schrijf de hele zin (vergeet de ç niet!):', en: 'You are in the shop and ask how much it costs. Write the full sentence (watch the ç!):' },
      subPrompt: { nl: '« Hoeveel kost dat? » → ___', en: '“How much is that?” → ___' },
      answer: 'Ça fait combien ?', accept: ['ça fait combien', 'ça coûte combien', 'ça coûte combien ?', "c'est combien", "c'est combien ?", 'combien ça coûte', 'combien ça coûte ?'],
      speak: 'Ça fait combien ?',
      hint: { nl: 'Kijk naar Zoés vraag in de dialoog! Begint met Ça…', en: 'Look at Zoé’s question in the dialogue! Starts with Ça…' },
      example: { nl: 'Voorbeeld: Ça fait neuf euros.', en: 'Example: Ça fait neuf euros.' },
      work: { nl: '<strong>Ça fait combien ?</strong> (met cédille op Ç!).', en: '<strong>Ça fait combien ?</strong> (with cedilla on Ç!).' }
    },

    // Passage 3: M12 — Une carte postale de vacances
    {
      id: 'ls_11', mission: 'lezen', kind: 'read', type: 'mcq', passageKey: 'p_m12',
      tag: { nl: 'M12 · Begrijpend lezen', en: 'M12 · Reading comprehension' },
      prompt: { nl: 'Hoe is Noah naar de zee gereisd?', en: 'How did Noah travel to the seaside?' },
      subPrompt: null,
      choices: ['Met de trein (en train)', 'Met het vliegtuig (en avion)', 'Met de auto (en voiture)', 'Met de boot (en bateau)'],
      answer: 'Met de trein (en train)',
      speak: 'On est partis samedi matin en train.',
      hint: { nl: 'Lees de eerste zin van de kaart (« On est partis… »).', en: 'Read the first sentence of the postcard (“On est partis…”).' },
      example: { nl: 'Voorbeeld: en train = met de trein.', en: 'Example: en train = by train.' },
      work: { nl: '« On est partis samedi matin <strong>en train</strong> ! » = met de trein.', en: '“On est partis samedi matin <strong>en train</strong> !” = by train.' }
    },
    {
      id: 'ls_12', mission: 'lezen', kind: 'read', type: 'mcq', passageKey: 'p_m12',
      tag: { nl: 'M12 · Begrijpend lezen', en: 'M12 · Reading comprehension' },
      prompt: { nl: 'Hoe gaan ze ’s morgens naar het strand?', en: 'How do they go to the beach in the morning?' },
      subPrompt: null,
      choices: ['Te voet (à pied)', 'Met de fiets (à vélo)', 'Met de trein (en train)', 'Met de bus (en bus)'],
      answer: 'Te voet (à pied)',
      speak: 'Le matin, nous allons à la plage à pied.',
      hint: { nl: 'Zoek « à la plage » in de kaart.', en: 'Look for “à la plage” in the postcard.' },
      example: { nl: 'Voorbeeld: à pied = te voet · à vélo = met de fiets.', en: 'Example: à pied = on foot · à vélo = by bike.' },
      work: { nl: '« Le matin, nous allons à la plage <strong>à pied</strong>. » = te voet (en morgen gaan ze fietsen!).', en: '“Le matin, nous allons à la plage <strong>à pied</strong>.” = on foot (tomorrow is the bike ride!).' }
    },
    {
      id: 'ls_13', mission: 'lezen', kind: 'read', type: 'mcq', passageKey: 'p_m12',
      tag: { nl: 'M12 · Begrijpend lezen', en: 'M12 · Reading comprehension' },
      prompt: { nl: 'Wat staat er voor MORGEN op de planning?', en: 'What is planned for TOMORROW?' },
      subPrompt: null,
      choices: ['Een fietstocht maken (à vélo)', 'Naar huis vertrekken met de trein', 'Naar de bergen gaan', 'Een nieuwe koffer kopen'],
      answer: 'Een fietstocht maken (à vélo)',
      speak: 'Demain, nous allons faire une promenade à vélo.',
      hint: { nl: 'Zoek het woord « Demain » (morgen) en de futur proche (« nous allons… »).', en: 'Find “Demain” (tomorrow) and the near future (“nous allons…”).' },
      example: { nl: 'Voorbeeld: faire une promenade à vélo = een fietstocht maken.', en: 'Example: faire une promenade à vélo = to go for a bike ride.' },
      work: { nl: '« <strong>Demain</strong>, nous allons faire une promenade <strong>à vélo</strong>. » = een fietstocht maken.', en: '“<strong>Demain</strong>, nous allons faire une promenade <strong>à vélo</strong>.” = go for a bike ride.' }
    },
    {
      id: 'ls_14', mission: 'lezen', kind: 'write', type: 'type', passageKey: 'p_m12', articleCheck: false,
      tag: { nl: 'M12 · Schrijfoefening', en: 'M12 · Short writing' },
      prompt: { nl: 'Schrijf een antwoord op Noahs kaart (« Ik ga met het vliegtuig vertrekken »): vul 2 woorden in (aller + infinitief):', en: 'Write a reply to Noah (“I am going to leave by plane”): fill in 2 words (aller + infinitive):' },
      subPrompt: { nl: 'Je ___ en avion !', en: 'Je ___ en avion !' },
      answer: 'vais partir', accept: ['je vais partir', 'je vais partir en avion'],
      speak: 'Je vais partir en avion !',
      hint: { nl: 'Futur proche = je + aller (vais) + infinitief van vertrekken (partir).', en: 'Near future = je + aller (vais) + infinitive of to leave (partir).' },
      example: { nl: 'Voorbeeld: Nous allons voyager.', en: 'Example: Nous allons voyager.' },
      work: { nl: 'Je <strong>vais partir</strong> en avion (aller vervoegd + infinitief partir).', en: 'Je <strong>vais partir</strong> en avion (conjugated aller + infinitive partir).' }
    },

    // Passage 4: M13 — Dans notre classe
    {
      id: 'ls_15', mission: 'lezen', kind: 'read', type: 'mcq', passageKey: 'p_m13',
      tag: { nl: 'M13 · Begrijpend lezen', en: 'M13 · Reading comprehension' },
      prompt: { nl: 'Waar staat de bank van de leerling precies?', en: 'Where exactly is the pupil’s desk?' },
      subPrompt: null,
      choices: ['Voor het bord, tussen Léo en Sofia', 'Achter het bord, tegen de muur', 'Onder het bord, naast de kast', 'Tussen de kast en het bord'],
      answer: 'Voor het bord, tussen Léo en Sofia',
      speak: 'Mon banc est devant le tableau, entre Léo et Sofia.',
      hint: { nl: 'Check de twee voorzetsels in zin 2: « devant » en « entre ».', en: 'Check the two prepositions in sentence 2: “devant” and “entre”.' },
      example: { nl: 'Voorbeeld: devant = voor · entre = tussen.', en: 'Example: devant = in front of · entre = between.' },
      work: { nl: '« Mon banc est <strong>devant</strong> le tableau, <strong>entre</strong> Léo et Sofia » = voor het bord, tussen Léo en Sofia.', en: '“Mon banc est <strong>devant</strong> le tableau, <strong>entre</strong> Léo et Sofia” = in front of the board, between Léo and Sofia.' }
    },
    {
      id: 'ls_16', mission: 'lezen', kind: 'read', type: 'mcq', passageKey: 'p_m13',
      tag: { nl: 'M13 · Begrijpend lezen', en: 'M13 · Reading comprehension' },
      prompt: { nl: 'Waar staat de boekentas (le cartable) en waar staat de kast (l’armoire)?', en: 'Where is the school bag and where is the cupboard?' },
      subPrompt: null,
      choices: ['Boekentas onder de bank; kast tegen de muur', 'Boekentas op de bank; kast onder de muur', 'Boekentas achter de bank; kast voor de muur', 'Boekentas in de kast; kast voor het bord'],
      answer: 'Boekentas onder de bank; kast tegen de muur',
      speak: "Mon cartable est toujours sous mon banc et l'armoire est contre le mur.",
      hint: { nl: 'Check « sous » (onder) en « contre » (tegen)!', en: 'Check “sous” (under) and “contre” (against)!' },
      example: { nl: 'Voorbeeld: sous la table = onder de tafel · contre le mur = tegen de muur.', en: 'Example: sous la table = under the table · contre le mur = against the wall.' },
      work: { nl: '« <strong>sous</strong> mon banc » (onder de bank) en « <strong>contre</strong> le mur » (tegen de muur).', en: '“<strong>sous</strong> mon banc” (under the desk) and “<strong>contre</strong> le mur” (against the wall).' }
    },
    {
      id: 'ls_17', mission: 'lezen', kind: 'read', type: 'mcq', passageKey: 'p_m13',
      tag: { nl: 'M13 · Begrijpend lezen', en: 'M13 · Reading comprehension' },
      prompt: { nl: 'Wat moeten de leerlingen vandaag doen?', en: 'What do the pupils have to do today?' },
      subPrompt: null,
      choices: ['Tien nieuwe woorden leren', 'Een brief schrijven aan Emma', 'Tellen tot honderd', 'Hun boekentas naar de bakker brengen'],
      answer: 'Tien nieuwe woorden leren',
      speak: "Aujourd'hui, nous devons apprendre dix nouveaux mots.",
      hint: { nl: 'Lees de laatste zin vanaf « Aujourd’hui, nous devons… ».', en: 'Read the last sentence starting from “Aujourd’hui, nous devons…”.' },
      example: { nl: 'Voorbeeld: devoir = moeten · apprendre = leren · un mot = een woord.', en: 'Example: devoir = must · apprendre = to learn · un mot = a word.' },
      work: { nl: '« Aujourd’hui, nous <strong>devons apprendre dix nouveaux mots</strong> » = tien nieuwe woorden leren.', en: '“Aujourd’hui, nous <strong>devons apprendre dix nouveaux mots</strong>” = learn ten new words.' }
    },
    {
      id: 'ls_18', mission: 'lezen', kind: 'write', type: 'type', passageKey: 'p_m13', articleCheck: false,
      tag: { nl: 'M13 · Schrijfoefening', en: 'M13 · Short writing' },
      prompt: { nl: 'Vul de klasregel in het Frans aan (« Men moet luisteren in de klas » — 2 woorden):', en: 'Complete the classroom rule (“One must listen in class” — 2 words):' },
      subPrompt: { nl: '___ écouter en classe.', en: '___ écouter en classe.' },
      answer: 'Il faut', accept: ['il faut écouter', 'il faut écouter en classe'],
      speak: 'Il faut écouter en classe.',
      hint: { nl: 'Kijk naar zin 4 van de tekst! Welke twee woorden betekenen « men moet »?', en: 'Look at sentence 4 of the text! Which two words mean “one must”?' },
      example: { nl: 'Voorbeeld: Il faut fermer sa trousse.', en: 'Example: Il faut fermer sa trousse.' },
      work: { nl: '<strong>Il faut</strong> + infinitief (écouter) = men moet luisteren.', en: '<strong>Il faut</strong> + infinitive (écouter) = one must listen.' }
    }
  ];

  // Reference cheat sheet data (Vocab + Conjugations + Grammar rules)
  const CHEAT_DATA = {
    vocab: [
      {
        mission: 'M10 — Voilà mon école!',
        items: [
          ['une école', 'f', 'een school', 'a school'],
          ['une leçon', 'f', 'een les', 'a lesson'],
          ['une journée', 'f', 'een dag', 'a day'],
          ['le matin', 'm', 'de morgen', 'morning'],
          ['le soir', 'm', 'de avond', 'evening'],
          ['le temps', 'm', 'de tijd', 'time'],
          ['une minute', 'f', 'een minuut', 'a minute'],
          ['une seconde', 'f', 'een seconde', 'a second'],
          ['un mot', 'm', 'een woord', 'a word'],
          ['une phrase', 'f', 'een zin', 'a sentence'],
          ['le néerlandais', 'm', 'het Nederlands', 'Dutch'],
          ['une tartine', 'f', 'een boterham', 'slice of bread'],
          ['lire / écrire', 'v', 'lezen / schrijven', 'to read / write'],
          ['parler / travailler', 'v', 'praten / werken', 'to speak / work'],
          ['sans / on', 'e', 'zonder / men', 'without / one'],
          ['à quelle heure ?', 'e', 'om hoe laat?', 'at what time?'],
          ['il est quelle heure ?', 'e', 'hoe laat is het?', 'what time is it?'],
          ['il est deux heures / midi', 'e', 'het is 2 uur / middag', 'it is 2 o’clock / noon']
        ]
      },
      {
        mission: 'M11 — Tu achètes quoi?',
        items: [
          ['une baguette', 'f', 'een stokbrood', 'a baguette'],
          ['une bouteille', 'f', 'een fles', 'a bottle'],
          ['la caisse', 'f', 'de kassa', 'the checkout'],
          ['la charcuterie', 'f', 'de vleeswaren', 'cold cuts'],
          ['la confiture', 'f', 'de confituur / jam', 'jam'],
          ['une glace', 'f', 'een ijsje', 'an ice cream'],
          ['la soupe', 'f', 'de soep', 'soup'],
          ['la viande', 'f', 'het vlees', 'meat'],
          ['un gâteau', 'm', 'een taart', 'a cake'],
          ['le chocolat', 'm', 'de chocolade', 'chocolate'],
          ['le pain / un croissant', 'm', 'het brood / een croissant', 'bread / croissant'],
          ['acheter / payer', 'v', 'kopen / betalen', 'to buy / pay'],
          ['vouloir / manger / boire', 'v', 'willen / eten / drinken', 'want / eat / drink'],
          ['Ça fait combien ?', 'e', 'Hoeveel kost dat?', 'How much is it?']
        ]
      },
      {
        mission: 'M12 — Les super vacances!',
        items: [
          ['les vacances', 'pl', 'de vakantie', 'the holidays'],
          ['un avion → en avion', 'm', 'vliegtuig → met het vliegtuig', 'plane → by plane'],
          ['un bateau → en bateau', 'm', 'boot → met de boot', 'boat → by boat'],
          ['un train → en train', 'm', 'trein → met de trein', 'train → by train'],
          ['une voiture → en voiture', 'f', 'auto → met de auto', 'car → by car'],
          ['un vélo → à vélo', 'm', 'fiets → met de fiets', 'bike → by bike'],
          ['à pied', 'e', 'te voet', 'on foot'],
          ['la mer / la plage', 'f', 'de zee / het strand', 'sea / beach'],
          ['la montagne', 'f', 'de berg(en)', 'mountain(s)'],
          ['une valise', 'f', 'een koffer', 'a suitcase'],
          ['partir / voyager', 'v', 'vertrekken / reizen', 'to leave / travel'],
          ['C’est chouette / intéressant !', 'e', 'Het is tof / interessant!', 'It’s great / interesting!'],
          ['On est partis !', 'e', 'We zijn weg!', 'We’re off!']
        ]
      },
      {
        mission: 'M13 — Tu es où en classe?',
        items: [
          ['une année', 'f', 'een jaar (duur)', 'a year'],
          ['aujourd’hui / demain', 'e', 'vandaag / morgen', 'today / tomorrow'],
          ['déjà / tout de suite', 'e', 'al / onmiddellijk', 'already / right away'],
          ['un devoir', 'm', 'een huiswerk', 'homework'],
          ['apprendre / comprendre', 'v', 'leren / begrijpen', 'to learn / understand'],
          ['compter / fermer', 'v', 'tellen / sluiten', 'to count / close'],
          ['pouvoir / devoir', 'v', 'kunnen / moeten', 'can / must'],
          ['il faut (+ inf.)', 'e', 'je moet / men moet', 'one must'],
          ['sur ↔ sous', 'e', 'op ↔ onder', 'on ↔ under'],
          ['devant ↔ derrière', 'e', 'voor ↔ achter', 'in front of ↔ behind'],
          ['entre / contre', 'e', 'tussen / tegen', 'between / against']
        ]
      }
    ],
    verbs: [
      ['lire (lezen)', 'lis', 'lis', 'lit', 'lisons', 'lisez', 'lisent', 'M10 · extra -s- in meervoud'],
      ['écrire (schrijven)', 'écris', 'écris', 'écrit', 'écrivons', 'écrivez', 'écrivent', 'M10 · extra -v- in meervoud'],
      ['acheter (kopen)', 'achète', 'achètes', 'achète', 'achetons', 'achetez', 'achètent', 'M11 · è in de schoen; géén è bij nous/vous'],
      ['vouloir (willen)', 'veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent', 'M11 · x-x-t + veulent'],
      ['boire (drinken)', 'bois', 'bois', 'boit', 'buvons', 'buvez', 'boivent', 'M11 · buv- (nous/vous), boiv- (ils)'],
      ['manger (eten)', 'mange', 'manges', 'mange', 'mangeons', 'mangez', 'mangent', 'M11 · -eons bij nous!'],
      ['aller (gaan)', 'vais', 'vas', 'va', 'allons', 'allez', 'vont', 'M12 · futur proche = aller + inf.'],
      ['partir (vertrekken)', 'pars', 'pars', 'part', 'partons', 'partez', 'partent', 'M12 · geen t enkelvoud; wel t meervoud'],
      ['pouvoir (kunnen)', 'peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent', 'M13 · x-x-t + peuvent'],
      ['devoir (moeten)', 'dois', 'dois', 'doit', 'devons', 'devez', 'doivent', 'M13 · dev- (nous/vous), doiv- (ils)'],
      ['apprendre (leren)', 'apprends', 'apprends', 'apprend', 'apprenons', 'apprenez', 'apprennent', 'M13 · geen d meervoud; nn bij ils'],
      ['comprendre (begrijpen)', 'comprends', 'comprends', 'comprend', 'comprenons', 'comprenez', 'comprennent', 'M13 · zelfde als apprendre']
    ]
  };

  const api = { MISSIONS, PASSAGES, QUESTIONS, CHEAT_DATA };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.FRANS_DATA = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
