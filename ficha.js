/* Motor de fichas compartido por index.html y dm.html (se carga antes del script de cada página, después de conjuros, progresion, explicaciones, haki, entregas, prestigio y npcs).
   Trae CHARS (los personajes), el armado por nivel (levelSrc, buildChar, localize), la limpieza de lo que llega de la nube (merge del estado, cleanProg del progreso),
   las cuentas de Haki, prestigio y subida de nivel, y los formularios de objetos por tipo.
   Cada página define lo suyo: $, S, cur, C() (el personaje abierto), T y show() (el panel abierto) y render(). */
/* ===================== PERSONAJES ===================== */
/* Armas: hit y mod SIN Haki; el Endurecimiento suma su bono cuando está activo.
   Textos: {es,en}. En inglés, los términos del juego van como en los libros (ver glosario.md).
   Los tipos de daño (type, ty, ty2, extraType, hitType), las salvaciones (sv, save) y las unidades simples de r, d y c ("30 pies", "1 minuto")
   se escriben en español y se traducen solos (ver IDIOMA más abajo). */
/* shout:1 en una acción del rol: afecta a un área o a varias criaturas y al usarla se anuncia a toda la mesa (shouts, ver prestigio.js). fx: lo que hace, en una línea (máx. 120), sin números que cambien con el nivel */
const CHARS = {
  udon:{
    name:"Udon", bounty:"", sub:{es:"Guerrero · Black Weapon · Nivel {lvl} · Humano · Samurái",en:"Warrior · Black Weapon · Level {lvl} · Human · Samurai"},
    haki:["weaponHardening"],hakiFrom:{weaponHardening:"pres"}, // hakiFrom: origen de cada rasgo (pres comprado, up aficionado mejorado o texto); sin dato = de la hoja
    inv:{money:1000,items:[{w:"main",eq:1},{w:"sc",eq:1}]},
    cls:"warrior", sc:"blackWeapon", scores:{FUE:20,DES:13,CON:16,INT:8,SAB:10,CAR:10}, tags:["race:human","armor:light","armor:medium","armor:heavy"],
    level:7, prof:3, ac:15, maxHp:66, init:1, speed:{es:"30 pies",en:"30 feet"},
    critMin:"=lvl>=15?17:lvl>=7?18:19", attacksPerAction:"=apa",
    saves:{FUE:[8,1],DES:[1,0],CON:[6,1],INT:[-1,0],SAB:[0,0],CAR:[0,0]},
    abil:{FUE:5,DES:1,CON:3,INT:-1,SAB:0,CAR:0},
    skills:{acrobacias:1,historia:1,perspicacia:1,intimidacion:1,persuasion:1},
    hardening:{bonus:3,res:"haki",turns:10},
    execute:{name:{es:"Ejecutar",en:"Execute"},dice:"{exec}",type:"trueno",res:"ejecutar",note:{es:"CD {8+prof+FUE} de FUE o empujado 10 pies y derribado",en:"DC {8+prof+FUE} STR save or pushed 10 feet and knocked prone"}},
    blackArmory:true,
    role:{name:{es:"Primer oficial",en:"First Mate"},passive:{es:"Presencia de comandante",en:"Commanding Presence"},
      desc:{es:"Tras unas palabras motivadoras (1 minuto hablando a la tripulación), hasta {prof} criaturas ganan {lvl} PV temporales, que duran hasta el siguiente descanso largo. Puede incluirse a sí mismo. Los PV temporales no se acumulan.",
        en:"After a few motivating words (1 minute addressing the crew), up to {prof} creatures gain {lvl} temporary hit points that last until the next long rest. You can include yourself. Temporary hit points don't stack."},
      tools:{es:"Intimidación y Persuasión (ya las tenía)",en:"Intimidation and Persuasion (already proficient)"},
      out:{es:"Del libro (no está en la hoja del DM): como acción, da ventaja en una prueba relacionada con el barco durante 1 hora.",en:"From the book (not on the DM's sheet): as an action, grants advantage on a ship-related skill check for the next hour."}},
    weapons:{
      main:{name:{es:"Katana principal",en:"Main Katana"},hit:8,dice:"1d8",mod:5,type:"cortante",abil:"FUE"},
      sc:{name:{es:"Katana del Shogun Carmesí",en:"Crimson Shogun Katana"},hit:10,dice:"1d8",mod:7,type:"cortante",abil:"FUE"}
    },
    resources:[
      {id:"ejecutar",name:{es:"Ejecutar",en:"Execute"},max:"=prof",rest:"long"},
      {id:"embestida",name:{es:"Golpe embestida",en:"Dashing Strike"},max:"=prof",rest:"long"},
      {id:"haki",name:{es:"Endurecimiento (Haki)",en:"Weapon Hardening (Haki)"},max:3,rest:"long"},
      {id:"viento",name:{es:"Viento de Acero",en:"Steel Wind Strike"},max:1,rest:"long"},
      {id:"aliento",name:{es:"Tomar aliento",en:"Second Wind"},max:1,rest:"short"},
      {id:"oleada",name:{es:"Oleada de acción",en:"Action Surge"},max:"=lvl>=17?2:1",rest:"short"}
    ],
    actions:[
      {cost:"accion",kind:"attack",w:"main",name:{es:"Katana principal",en:"Main Katana"},note:{es:"Atacar: {apa} golpes por acción (Ataque extra)",en:"Attack: {apa} attacks per action (Extra Attack)"}},
      {cost:"accion",kind:"dash",name:{es:"Golpe embestida",en:"Dashing Strike"},res:"embestida",dc:"=8+prof+FUE",save:"DES",dmg:"2d8+{FUE}",type:"cortante",note:{es:"Embistes en línea recta hasta 20 pies sin provocar ataques. Afecta a todos a 5 pies del recorrido",en:"You rush in a straight line up to 20 feet without provoking attacks. Hits every creature within 5 feet of the path"}},
      {cost:"accion",kind:"steel",fixedW:true,name:{es:"Golpe de Viento de Acero",en:"Steel Wind Strike"},res:"viento",hit:"=prof+FUE",dmg:"6d10",type:"fuerza",targets:5,note:{es:"Katana del Shogun · hasta 5 objetivos a 30 pies, luego te teletransportas junto a uno",en:"Shogun Katana · up to 5 targets within 30 feet, then you teleport next to one of them"}},
      {cost:"adicional",kind:"attack",w:"sc",offhand:true,name:{es:"Katana del Shogun Carmesí",en:"Crimson Shogun Katana"},note:{es:"Segunda arma · requiere haber usado la acción de Atacar",en:"Second weapon · requires having taken the Attack action"}},
      {cost:"adicional",kind:"haki",hakiId:"weaponHardening",name:{es:"Endurecimiento (Haki)",en:"Weapon Hardening (Haki)"},res:"haki",note:{es:"+3 al ataque y daño de ambas katanas durante 1 minuto (10 turnos)",en:"+3 to attack and damage with both katanas for 1 minute (10 turns)"}},
      {cost:"adicional",kind:"heal",name:{es:"Tomar aliento",en:"Second Wind"},res:"aliento",heal:"1d10+{lvl}",note:{es:"Recuperas PV",en:"You regain hit points"}},
      {cost:"reaccion",kind:"deflect",onHit:1,w:"sc",fixedW:true,name:{es:"Desvío",en:"Deflection"},note:{es:"Cuando te aciertan cuerpo a cuerpo: si tu ataque iguala o supera el del enemigo, desvías y le haces daño",en:"When a melee attack hits you: if your attack roll equals or beats the enemy's, you deflect it and deal damage"}},
      {cost:"reaccion",kind:"attack",w:"main",on:"leave",name:{es:"Ataque de oportunidad",en:"Opportunity Attack"},note:{es:"Cuando un enemigo sale de tu alcance",en:"When an enemy leaves your reach"}},
      {cost:"gratis",kind:"surge",name:{es:"Oleada de acción",en:"Action Surge"},res:"oleada",note:{es:"Una acción extra este turno (2 golpes más)",en:"One extra action this turn (2 more attacks)"}},
      {cost:"fuera",role:true,kind:"group",name:{es:"Presencia de comandante",en:"Commanding Presence"},shout:1,fx:{es:"Unas palabras de aliento: varias criaturas ganan PV temporales hasta su próximo descanso largo",en:"A few rousing words: several creatures gain temporary HP until their next long rest"},temp:"=lvl",t:"=prof",note:{es:"1 minuto de palabras motivadoras: hasta {prof} criaturas ganan {lvl} PV temporales hasta el siguiente descanso largo",en:"1 minute of motivating words: up to {prof} creatures gain {lvl} temporary hit points until the next long rest"}},
      {cost:"gratis",kind:"info",res:"ejecutar",name:{es:"Ejecutar",en:"Execute"},note:{es:"Una vez por turno, al impactar cuerpo a cuerpo: +{exec} de trueno; CD {8+prof+FUE} de FUE o empujado 10 pies y derribado. Aparece en la bandeja del ataque",en:"Once per turn, on a melee hit: +{exec} thunder; DC {8+prof+FUE} STR save or pushed 10 feet and knocked prone. It shows up in the attack tray"}},
      {cost:"accion",role:true,kind:"group",dur:10,name:{es:"Grito de batalla",en:"Rallying Cry"},shout:1,fx:{es:"Aliados a 60 pies: recuperan PV y tienen ventaja en su próxima tirada durante 1 minuto",en:"Allies within 60 feet: regain HP and have advantage on their next roll within 1 minute"},once:"grito",heal:"=prof",
        msg:{es:"Aliados a 60 pies: ventaja en su próxima tirada durante 1 minuto y recuperan {prof} PV.",en:"Allies within 60 feet: advantage on their next roll within 1 minute, and they regain {prof} hit points."},
        note:{es:"aliados a 60 pies tienen ventaja en su próxima tirada de ataque, salvación o prueba durante 1 minuto y recuperan {prof} PV. Una vez por descanso corto o largo",en:"Allies within 60 feet have advantage on their next attack roll, saving throw or ability check within 1 minute and regain {prof} hit points. Once per short or long rest"}}
    ]
  },
  codel:{
    name:"Codel", bounty:"", sub:{es:"Sacerdote · Sky Domain · Nivel {lvl} · Birkan · Mercenario",en:"Priest · Sky Domain · Level {lvl} · Birkan · Mercenary"},
    haki:["auraDetection","predictOutcome","glimpse"],hakiFrom:{auraDetection:{es:"Raza: Birkan (Mantra Specialist)",en:"Race: Birkan (Mantra Specialist)"}},
    inv:{money:124000,items:[{w:"main",eq:1},{w:"pistol",eq:1},{k:"balas",n:{es:"Balas de pistola",en:"Pistol bullets"},q:20},{n:{es:"Escudo",en:"Shield"},q:1,eq:1},{n:{es:"Símbolo sagrado",en:"Holy symbol"},q:1,eq:1},{k:"kits",n:{es:"Kits de sanación",en:"Healer's kits"},q:2},{n:{es:"Dial de tono",en:"Tone Dial"},q:1,eq:1}]},
    cls:"priest", sc:"skyDomain", scores:{FUE:8,DES:15,CON:16,INT:8,SAB:18,CAR:9}, tags:["race:skyIslander","caster","fruit","armor:light","armor:medium","armor:heavy","feat:spellcasterDisruptor"],
    level:7, prof:3, ac:18, maxHp:62, init:2, speed:{es:"30 pies",en:"30 feet"},
    critMin:20, attacksPerAction:1,
    saves:{FUE:[-1,0],DES:[2,0],CON:[3,0],INT:[-1,0],SAB:[7,1],CAR:[2,1]},
    abil:{FUE:-1,DES:2,CON:3,INT:-1,SAB:4,CAR:-1},
    skills:{perspicacia:1,investigacion:1,medicina:1,persuasion:1,religion:1},
    rerolls:[{res:"predecir",name:{es:"Predecir el resultado",en:"Predict Outcome"},react:true}],
    role:{name:{es:"Doctor",en:"Doctor"},passive:{es:"Tratamiento avanzado",en:"Advanced Treatment"},
      desc:{es:"Al estabilizar con un kit de sanación, la criatura recupera 1 PV. Entiende y analiza toda forma de medicina y sabe usar y administrar antídotos, medicinas y herramientas médicas.",
        en:"When you stabilize a creature with a healer's kit, it also regains 1 hit point. You understand and analyze all forms of medicine and can use and administer antidotes, medicine and medical tools."},
      tools:{es:"Medicina, kit de herborista, útiles de cervecero y suministros de alquimista",en:"Medicine, herbalism kit, brewer's supplies and alchemist's supplies"},
      out:{es:"Fuera de combate: si una criatura sufre una enfermedad, ceguera, sordera, parálisis o envenenamiento, puede gastar ฿400.000 en suministros para curarla en 1 hora.",
        en:"Out of combat: if a creature suffers from disease, blindness, deafness, paralysis or poison, you can spend ฿400,000 on medical supplies to treat it over 1 hour."}},
    passive:{es:"Resistencia a trueno, rayo y veneno. Inmune a envenenado y a enfermedades. Ventaja en salvaciones contra conjuros lanzados a 5 pies (Disruptor de lanzadores).",
      en:"Resistance to thunder, lightning and poison. Immune to the poisoned condition and to disease. Advantage on saving throws against spells cast within 5 feet (Spellcaster Disruptor)."},
    /* Defensas contra el daño (DAÑO RECIBIDO): k res | imm | vul | red (reducción n); on/not: tipos en español; nm: solo daño no mágico; fruit: se apaga con kairoseki; only/muscle: estado activo */
    def:[{k:"res",on:"trueno rayo",src:"Sky Domain"},{k:"res",on:"veneno",src:{es:"Voluntad de Kami",en:"Kami's Will"}},{k:"imm",on:"contundente perforante cortante",nm:1,fruit:1,src:{es:"Cuerpo de mochi",en:"Mochi Body"}}],
    storm:"1d8", stormName:{es:"Poder de tormenta",en:"Storm Power"}, wrath:{res:"canal",name:{es:"Ira Destructiva",en:"Destructive Wrath"}}, foretell:true,
    /* Fruta: Voluntad, CD, ataque y cargas se calculan con las reglas de la casa (ver FRUTAS más abajo) */
    fruit:{name:"Mochi Mochi no Mi",strengthen:0,seaAC:16,
      seaLabel:{es:"Kairoseki (piedra marina)",en:"Seastone (kairoseki)"},
      seaHint:{es:"Tócalo si estás en contacto con kairoseki. El agua no le quita el mochi ni el Escudo de Mochi; en el agua solo no puede nadar.",en:"Tap it if you're touching seastone. Water doesn't take away the mochi or the Mochi Shield; in water you just can't swim."},
      seaNote:{es:"Kairoseki: sin nada de la fruta. Pierde el Escudo de Mochi (CA 16), la inmunidad del Cuerpo de mochi, las armas de mochi y las técnicas de concentración.",en:"Seastone: nothing from the fruit works. You lose the Mochi Shield (AC 16), the Mochi Body immunity, mochi weapons and concentration techniques."},
      passive:{es:"Cuerpo de mochi: inmune a daño contundente, perforante y cortante de ataques no mágicos; terreno difícil de mochi o pegajoso sin coste extra. Alcance de mochi: 15 pies en tus ataques cuerpo a cuerpo durante tu turno. Escudo de Mochi: +2 CA (ya incluido en la CA 18), sin cargas.",
        en:"Mochi Body: immune to bludgeoning, piercing and slashing damage from nonmagical attacks; mochi or sticky difficult terrain costs no extra movement. Mochi Reach: 15-foot reach on your melee attacks during your turn. Mochi Shield: +2 AC (already included in AC 18), no charges."},
      mwNote:{es:"Arma mágica (supera resistencias), con competencia. Al golpear a una criatura a 5 pies o menos: salvación de FUE CD {fdc} o queda agarrada.",en:"Magic weapon (overcomes resistances), with proficiency. When you hit a creature within 5 feet: DC {fdc} STR save or it is grappled."},
      weapons:{
        maza:{name:{es:"Maza de mochi",en:"Mochi Mace"},hit:2,dice:"2d6",mod:-1,type:"contundente",abil:"FUE"},
        latigo:{name:{es:"Látigo de mochi",en:"Mochi Whip"},hit:5,dice:"1d4",mod:2,type:"cortante",abil:"DES",note:{es:"sutil",en:"finesse"}},
        lanza:{name:{es:"Lanza de mochi",en:"Mochi Spear"},hit:2,dice:"1d6",mod:-1,type:"perforante",abil:"FUE",note:{es:"1d8−1 a dos manos · arrojadiza 20/60 pies",en:"1d8−1 two-handed · thrown 20/60 feet"}}
      },
      free:[
        {kind:"mweapon",cost:"adicional",name:{es:"Arma de mochi",en:"Mochi Weapon"},note:{es:"Conviertes una parte del cuerpo en un arma de la lista. Solo una activa; se desactiva con otra acción adicional",en:"You turn part of your body into a weapon from the list. Only one at a time; dismiss it with another bonus action"}},
        {kind:"use",cost:"adicional",name:{es:"Endurecer mochi",en:"Harden Mochi"},note:{es:"Endureces el mochi en un bloque sólido de hasta 10×10 pies; las criaturas dentro pasan al espacio libre más cercano",en:"You harden mochi into a solid block up to 10×10 feet; creatures inside move to the nearest unoccupied space"}},
        {kind:"use",cost:"accion",name:{es:"Moldear Mochi",en:"Mold Mochi"},note:{es:"Truco, 20 pies: mueves el mochi 5 pies, le das una forma simple durante 1 hora o lo endureces. Máximo 2 efectos no instantáneos a la vez",en:"Cantrip, 20 feet: you move mochi 5 feet, give it a simple shape for 1 hour or harden it. Up to 2 non-instantaneous effects at a time"}}
      ],
      tech:[
        {id:"crear",n:{es:"Crear o destruir mochi",en:"Create or Destroy Mochi"},l:1,c:"accion",r:"20 pies",pw:1,sum:{es:"Creas o destruyes 10 galones de mochi, o un cubo de 20 pies que apaga llamas. Cada carga extra: +10 galones o +5 pies de cubo.",en:"You create or destroy 10 gallons of mochi, or a 20-foot cube that puts out flames. Each extra charge: +10 gallons or +5 feet of cube."}},
        {id:"willow",n:"Willow Mochi",l:1,c:"accion",r:{es:"Radio de 10 pies",en:"10-foot radius"},sv:"DES",half:1,dmg:"2d6",ty:"contundente",up:"1d6",pw:1,sum:{es:"Quien falla recibe el daño y no puede usar reacciones hasta tu siguiente turno; quien supera, la mitad. +1d6 por carga extra.",en:"On a failure, a creature takes the damage and can't take reactions until your next turn; on a success, half. +1d6 per extra charge."}},
        {id:"burning",n:"Burning Mochi",l:1,c:"accion",r:"60 pies",hits:3,uh:1,dmg:"2d6",ty:"fuego",pw:1,sum:{es:"Lanzas puños de mochi ardiente: un ataque a distancia por puño. +1 puño por carga extra.",en:"You hurl fists of burning mochi: one ranged attack per fist. +1 fist per extra charge."}},
        {id:"agarre",n:{es:"Agarre de Mochi",en:"Mochi Grab"},l:3,c:"accion",r:"30 pies",d:"1 minuto",conc:1,sv:"FUE",dmg:"2d6",ty:"contundente",
          rep:{c:"accion",l:{es:"Aplastar",en:"Crush"},fx:{sv:"FUE",half:1,dmg:"2d6",ty:"contundente",sum:{es:"Aprietas a la criatura atrapada; mitad si supera.",en:"You squeeze the trapped creature; half on a success."}}},
          sum:{es:"Una mano de mochi atrapa a una criatura: si falla, recibe el daño y queda apresada. Para escapar, prueba de FUE contra CD {fdc}. Con una acción, la aplastas.",en:"A mochi hand grabs a creature: on a failure, it takes the damage and is restrained. To escape, a STR check against DC {fdc}. As an action, you crush it."}},
        {id:"zangiri",n:"Zan Giri Mochi",l:5,c:"adicional",r:{es:"Personal",en:"Self"},d:"1 minuto",conc:1,
          rep:{c:"",l:{es:"+1d8 de fuerza",en:"+1d8 force"},fx:{dmg:"1d8",ty:"fuerza",sum:{es:"Solo una vez: ventaja en un ataque con arma y, si impacta, suma este daño.",en:"Only once: advantage on a weapon attack and, if it hits, add this damage."}}},
          sum:{es:"Ruedas como una dona gigante: tu movimiento no provoca ataques de oportunidad y ganas +30 pies de velocidad este turno. Una vez, ventaja en un ataque con arma y +1d8 de fuerza si impacta.",en:"You roll like a giant donut: your movement doesn't provoke opportunity attacks and you gain +30 feet of speed this turn. Once, advantage on a weapon attack and +1d8 force if it hits."}},
        {id:"mano",n:{es:"Mano de Mochi",en:"Mochi Hand"},l:5,c:"accion",r:"20 pies",d:"1 minuto",conc:1,pw:1,rep:{c:"adicional",l:{es:"Mover la mano",en:"Move the hand"}},
          sum:{es:"Una Mano Grande (CA 20, 62 PV, FUE 26) se mueve 20 pies y hace una de estas opciones. Con 6 o más cargas: Puño +2d8 y Atrapadora +2d6 por carga extra.",en:"A Large hand (AC 20, 62 HP, STR 26) moves 20 feet and does one of these options. With 6 or more charges: Clenched Fist +2d8 and Grasping Hand +2d6 per extra charge."},
          opts:[
            {n:{es:"Puño cerrado",en:"Clenched Fist"},atk:1,dmg:"4d8",ty:"fuerza",up:"2d8",sum:{es:"La mano golpea a una criatura.",en:"The hand strikes a creature."}},
            {n:{es:"Mano impulsora",en:"Forceful Hand"},sum:{es:"Empuja a una criatura 5 + 20 pies.",en:"Pushes a creature 5 + 20 feet."}},
            {n:{es:"Mano atrapadora",en:"Grasping Hand"},dmg:"2d6+{SAB}",ty:"contundente",up:"2d6",sum:{es:"Agarra a una criatura; con una acción adicional la aplasta con este daño (usa tu modificador de SAB).",en:"Grapples a creature; as a bonus action it crushes it for this damage (uses your WIS modifier)."}},
            {n:{es:"Mano interpuesta",en:"Interposing Hand"},sum:{es:"Se interpone: cobertura media contra una criatura.",en:"It gets in the way: half cover against one creature."}}]}
      ]},
    caster:{ability:"SAB",mod:"=SAB",dc:"=8+prof+SAB",atk:"=prof+SAB",slots:[4,3,3,1],cantrips:4,prepared:"=SAB+lvl",
      list:["guidance","light","mending","resistance","sacredFlame","spareTheDying","thaumaturgy","tollTheDead","wordOfRadiance",
        "bane","bless","ceremony","command","cureWounds","detectEvil","detectPoison","guidingBolt","healingWord","inflictWounds","purifyFood","sanctuary","shieldOfFaith",
        "aid","augury","blindness","borrowedKnowledge","calmEmotions","continualFlame","enhanceAbility","findTraps","gentleRepose","holdPerson","lesserRestoration","locateObject","prayerOfHealing","protectionFromPoison","wardingBond","zoneOfTruth",
        "auraOfVitality","beaconOfHope","bestowCurse","clairvoyance","createFood","daylight","fastFriends","feignDeath","glyphOfWarding","inciteGreed","lifeTransference","massHealingWord","motivationalSpeech","protectionFromEnergy","removeCurse","sending","spiritGuardians","spiritShroud",
        "auraOfLife","auraOfPurity","deathWard","divination","freedomOfMovement","guardianOfFaith","locateCreature"],
      domain:["fogCloud","thunderwave","gustOfWind","shatter","callLightning","sleetStorm","controlWater","iceStorm"]},
    weapons:{
      main:{name:{es:"Sable",en:"Saber"},hit:5,dice:"1d8",mod:2,type:"cortante",abil:"DES"},
      pistol:{name:{es:"Pistola",en:"Pistol"},hit:5,dice:"1d10",mod:0,type:"perforante",ammo:"balas",abil:"DES",flat:1}
    },
    resources:[
      {id:"canal",name:{es:"Canalizar divinidad",en:"Channel Divinity"},max:"=cd",rest:"short"},
      {id:"dial",name:{es:"Golpe atronador de dial",en:"Thunderous Dial Strike"},max:"=max(1,SAB)",rest:"long"},
      {id:"predecir",name:{es:"Predecir el resultado",en:"Predict Outcome"},max:"=prof",rest:"short"},
      {id:"pluma",name:{es:"Protección de las Nubes",en:"Protection of the Clouds"},max:1,rest:"short"},
      {id:"kami",name:{es:"Voluntad de Kami",en:"Kami's Will"},max:"=lvl*5",rest:"long",counter:true},
      {id:"tono",name:{es:"Dial de tono",en:"Tone Dial"},max:5,rest:"none",counter:true,dawn:"1d4+1"}
    ],
    actions:[
      {cost:"accion",kind:"attack",w:"main",name:{es:"Sable",en:"Saber"},note:{es:"Cuerpo a cuerpo · arma sutil",en:"Melee · finesse weapon"}},
      {cost:"accion",kind:"attack",w:"pistol",name:{es:"Pistola",en:"Pistol"},note:{es:"Alcance 30/120 pies · recarga · gasta 1 bala",en:"Range 30/120 feet · loading · uses 1 bullet"}},
      {cost:"accion",kind:"dash",dur:10,name:{es:"Voluntad de lo Divino",en:"Will of Divine"},res:"canal",dc:"=8+prof+SAB",save:"SAB",note:{es:"Canalizar divinidad. Cada humanoide enemigo a 30 pies que te vea u oiga: si falla, queda expulsado 1 minuto (huye y no usa reacciones; repite la salvación al final de sus turnos; termina si recibe daño). Voluntad Abrumadora: si su VD es {cr} o menos, queda inconsciente",
        en:"Channel Divinity. Each hostile humanoid within 30 feet that can see or hear you: on a failure, it is turned for 1 minute (it flees and can't take reactions; it repeats the save at the end of its turns; it ends if it takes damage). Overwhelming Willpower: if its CR is {cr} or lower, it falls unconscious"}},
      {cost:"accion",kind:"pool",name:{es:"Voluntad de Kami",en:"Kami's Will"},res:"kami",note:{es:"Al tocar. 5 PV de la reserva curan una enfermedad o neutralizan un veneno",en:"By touch. 5 hit points from the pool cure one disease or neutralize one poison"}},
      {cost:"accion",kind:"use",haki:true,hakiId:"auraDetection",name:{es:"Detección de aura",en:"Aura Detection"},note:{es:"Haki de Observación: detectas usuarios de Haki y de frutas del diablo a 120 pies",en:"Observation Haki: you detect Haki and Devil Fruit users within 120 feet"}},
      {cost:"reaccion",kind:"dash",onHit:1,name:{es:"Golpe atronador de dial",en:"Thunderous Dial Strike"},res:"dial",dc:"=8+prof+SAB",save:"DES",dmg:"2d8",type:"trueno o rayo",half:true,note:{es:"Cuando una criatura a 5 pies que ves te golpea. Eliges trueno o rayo",en:"When a creature within 5 feet that you can see hits you. You choose thunder or lightning"}},
      {cost:"accion",role:true,kind:"use",name:{es:"Estabilizar con kit",en:"Stabilize with Kit"},inv:"kits",note:{es:"Kit de sanación: una criatura moribunda queda estable y con 1 PV · gasta 1 kit",en:"Healer's kit: a dying creature becomes stable with 1 hit point · uses 1 kit"}},
      {cost:"accion",role:true,kind:"firstaid",name:{es:"Primeros auxilios",en:"First Aid"},heal:"1d6+4",note:{es:"cura 1d6 + 4 + el nivel (dados de golpe) de una criatura herida. Una vez por criatura hasta un descanso corto o largo",en:"Heals an injured creature 1d6 + 4 + its level (Hit Dice). Once per creature until a short or long rest"}},
      {cost:"reaccion",kind:"attack",w:"main",on:"cast",name:{es:"Disruptor de lanzadores",en:"Spellcaster Disruptor"},note:{es:"Una criatura a 5 pies lanza un conjuro: la atacas con el sable. Si la dañas, tiene desventaja para mantener la concentración",en:"A creature within 5 feet casts a spell: you attack it with your saber. If you damage it, it has disadvantage to maintain concentration"}},
      {cost:"reaccion",kind:"use",haki:true,hakiId:"predictOutcome",on:"allyRoll",name:{es:"Predecir el resultado",en:"Predict Outcome"},res:"predecir",note:{es:"Tú o un aliado a 30 pies vuelve a tirar el d20 de un ataque, prueba o salvación, ya visto el resultado",en:"You or an ally within 30 feet rerolls the d20 of an attack roll, ability check or saving throw after seeing the result"}},
      {cost:"fuera",kind:"use",name:{es:"Protección de las Nubes",en:"Protection of the Clouds"},res:"pluma",note:{es:"Caída de pluma (reacción al caer): tú y hasta 5 criaturas a 60 pies caen despacio y sin daño",en:"Feather Fall (reaction when falling): you and up to 5 creatures within 60 feet fall slowly and take no damage"}},
      {cost:"fuera",kind:"use",name:{es:"Dial de tono: grabar",en:"Tone Dial: Record"},res:"tono",note:{es:"Acción adicional, 1 carga: graba hasta 60 segundos. Grabación actual: «Esto va a destruir el mundo»",en:"Bonus action, 1 charge: records up to 60 seconds. Current recording: “This is going to destroy the world”"}},
      {cost:"fuera",kind:"use",name:{es:"Dial de tono: reproducir",en:"Tone Dial: Play"},note:{es:"Acción: reproduce lo grabado",en:"Action: plays back the recording"}},
      {cost:"reaccion",kind:"attack",w:"main",on:"leave",name:{es:"Ataque de oportunidad",en:"Opportunity Attack"},note:{es:"Cuando un enemigo sale de tu alcance",en:"When an enemy leaves your reach"}}
    ]
  },
  kalgo:{
    name:"Kalgo", bounty:"", sub:{es:"Bruiser · Black Fist · Nivel {lvl} · Mink · Arqueólogo",en:"Bruiser · Black Fist Style · Level {lvl} · Mink · Archaeologist"},
    haki:[],hakiCls:[{id:"armamentCoatedMuscles",c:"arm",n:{es:"Músculos recubiertos de Haki",en:"Armament-Coated Muscles"},from:{es:"Subclase: Black Fist",en:"Subclass: Black Fist"}}], // Haki de clase o subclase: cuenta para los tiers
    inv:{money:8000000,items:[{w:"main",eq:1},{w:"pistol",eq:1},{k:"balas",n:{es:"Balas de pistola",en:"Pistol bullets"},q:20},{n:{es:"Sombrero",en:"Hat"},q:1},{n:{es:"Log pose",en:"Log Pose"},q:1},{n:{es:"Herramientas de cartógrafo",en:"Cartographer's tools"},q:1},{n:{es:"Herramientas de navegante",en:"Navigator's tools"},q:1}]},
    cls:"bruiser", sc:"blackFist", furyKnown:["bruteForce","brace","focused","redirect"], scores:{FUE:19,DES:16,CON:18,INT:12,SAB:12,CAR:12}, tags:["race:mink","bg:archaeologist","fruit"],
    level:7, prof:3, ac:17, maxHp:75, init:3, speed:{es:"40 pies · trepar 20",en:"40 feet · climb 20"},
    critMin:20, attacksPerAction:"=apa",
    saves:{FUE:[7,1],DES:[3,0],CON:[7,1],INT:[1,0],SAB:[1,0],CAR:[1,0]},
    abil:{FUE:4,DES:3,CON:4,INT:1,SAB:1,CAR:1},
    skills:{acrobacias:1,atletismo:1,historia:1,percepcion:1,sigilo:1,supervivencia:1,persuasion:1,naturaleza:1},
    passive:{es:"Resistencia al rayo. Visión en la oscuridad 60 pies. Con al menos 1 punto de furia: ventaja en salvaciones de CON contra trampas, conjuros, veneno, enfermedad y alientos. Asalto espiritual: sus golpes sin arma y armas de Bruiser son mágicos. Honestidad duradera: +{ceil(lvl/4)} a Persuasión al decir la verdad sobre sus motivos.",
      en:"Lightning resistance. Darkvision 60 feet. With at least 1 fury point: advantage on CON saving throws against traps, spells, poison, disease and breath attacks. Spirit Assault: unarmed strikes and bruiser weapons are magical. Enduring Honesty: +{ceil(lvl/4)} to Persuasion when telling the truth about your motives."},
    def:[{k:"res",on:"rayo",src:"Mink"},{k:"res",on:"contundente perforante cortante",only:"frenzy",src:{es:"Emoción del combate",en:"Thrill of the Fight"}},
      {k:"red",n:"=CON",not:"fuerza psíquico",muscle:"def",src:{es:"Músculos de Haki",en:"Armament-Coated Muscles"}}],
    /* Frenesí (Emoción del combate, libro nuevo): +daño en armas de Bruiser; Músculos de Haki suma muscle al ataque y al daño en modo ataque */
    frenzy:{name:{es:"Emoción del combate",en:"Thrill of the Fight"},label:{es:"En frenesí",en:"Frenzied"},res:"emocion",dmg:"=prof",muscle:"=ceil(CON/2)",fury:"furia",dmgNote:{es:"Puños del Cosmos y golpes sin arma",en:"Fists of the Cosmos and unarmed strikes"},
      bar:{es:"+{prof} de daño (Puños y sin arma) · resiste contundente, perforante y cortante · ventaja en FUE",en:"+{prof} damage (Fists and unarmed) · resistance to bludgeoning, piercing and slashing · advantage on STR"},
      note:{es:"Dura 1 minuto. Termina si quedas inconsciente o si terminas tu turno sin haber atacado ni recibido daño desde tu último turno.",en:"Lasts 1 minute. It ends if you are knocked unconscious or if your turn ends without having attacked or taken damage since your last turn."},
      defOpt:{es:"Defensa: −{CON} al daño de cada golpe",en:"Defense: −{CON} to each hit's damage"},atkOpt:{es:"Ataque: +{ceil(CON/2)} al ataque y +{ceil(CON/2)} al daño",en:"Attack: +{ceil(CON/2)} to attack and +{ceil(CON/2)} to damage"},
      defTxt:{es:"Músculos de Haki: −{CON} al daño de cada golpe (salvo fuerza y psíquico)",en:"Armament-Coated Muscles: −{CON} to each hit's damage (except force and psychic)"},atkTxt:{es:"Músculos de Haki: +{ceil(CON/2)} al ataque y al daño",en:"Armament-Coated Muscles: +{ceil(CON/2)} to attack and damage"}},
    transform:{name:"Sulong",res:"sulong",ask:{es:"¿Ves la luna llena?",en:"Can you see the full moon?"},advAtk:true,hitDmg:"=lvl",hitType:"rayo",exh:1,endCost:"adicional",
      bar:{es:"+60 pies de velocidad · ventaja en ataques y en pruebas de FUE y DES · +{lvl} de rayo al hacer daño con un ataque o conjuro · 10 minutos",en:"+60 feet of speed · advantage on attack rolls and on STR and DEX checks · +{lvl} lightning when you deal damage with an attack or spell · 10 minutes"}},
    pulse:{tech:"pulse",name:"Pulse Wave",max:3,dmg:"3d6"},
    fruit:{name:"Zushi Zushi no Mi",strengthen:0,seaAC:17,
      seaLabel:{es:"Agua o kairoseki",en:"Water or seastone"},seaHint:{es:"Tócalo si estás en el agua o en contacto con kairoseki: anulan todos los poderes de la fruta.",en:"Tap it if you're in water or touching seastone: they cancel all of the fruit's powers."},
      seaNote:{es:"Agua o kairoseki: sin ningún poder de la fruta, tampoco Pulse Wave gratis. No puede nadar.",en:"Water or seastone: no fruit powers at all, not even free Pulse Wave. Can't swim."},
      passive:{es:"Legendaria · Paramecia alteradora del entorno: crea y manipula fuerzas gravitacionales. Con los Puños del Cosmos, Immovable Object y Levitate son gratis y a voluntad, y cada impacto cuerpo a cuerpo con los guanteletes puede desatar Pulse Wave de 3d6 sin acción ni cargas (hasta 3 por turno). Las técnicas se pueden usar en frenesí, también las de concentración.",
        en:"Legendary · Environment Altering Paramecia: creates and manipulates gravitational forces. With the Fists of the Cosmos, Immovable Object and Levitate are free and at will, and each melee hit with the gauntlets can unleash a 3d6 Pulse Wave without an action or charges (up to 3 per turn). Techniques can be used while frenzied, including concentration ones."},
      weapons:{},free:[],
      tech:[
        {id:"sapping",n:"Sapping Sting",l:0,c:"accion",r:"30 pies",sv:"CON",dmg:"2d4",ty:"necrótico",sum:{es:"Truco. Si falla, recibe el daño y queda derribado.",en:"Cantrip. On a failure, it takes the damage and is knocked prone."}},
        {id:"magnify",n:"Magnify Gravity",l:0,c:"accion",r:{es:"60 pies (radio de 10 pies)",en:"60 feet (10-foot radius)"},sv:"CON",half:1,dmg:"2d8",ty:"fuerza",up:"1d8",pw:1,sum:{es:"Si falla, recibe el daño y su velocidad baja a la mitad hasta el final de tu siguiente turno; si supera, la mitad del daño. Gratis a nivel 1; +1 carga por cada nivel extra (+1d8 cada uno).",en:"On a failure, it takes the damage and its speed is halved until the end of your next turn; on a success, half damage. Free at level 1; +1 charge per extra level (+1d8 each)."}},
        {id:"inamovible",n:"Immovable Object",l:0,c:"accion",r:"",sum:{es:"Gratis y a voluntad mientras lleves los Puños del Cosmos (normalmente cuesta 2 cargas).",en:"Free and at will while you wear the Fists of the Cosmos (normally costs 2 charges)."}},
        {id:"levitar",n:"Levitate",l:0,c:"accion",r:"",conc:1,sum:{es:"Gratis y a voluntad mientras lleves los Puños del Cosmos (normalmente cuesta 2 cargas). Concentración.",en:"Free and at will while you wear the Fists of the Cosmos (normally costs 2 charges). Concentration."}},
        {id:"ola",n:{es:"Ola Gravitatoria",en:"Gravity Wave"},l:3,c:"accion",r:{es:"Línea de 100×5 pies",en:"100×5-foot line"},sv:"FUE",half:1,dmg:"6d6",ty:"fuerza",up:"1d6",pw:1,maxN:9,sum:{es:"Si falla, recibe el daño y queda derribado; mitad si supera. +1d6 por cada carga extra, hasta 12d6.",en:"On a failure, it takes the damage and is knocked prone; half on a success. +1d6 per extra charge, up to 12d6."}},
        {id:"pulse",n:"Pulse Wave",l:3,c:"accion",r:{es:"Cono de 15 pies",en:"15-foot cone"},sv:"FUE",half:1,dmg:"6d6",ty:"fuerza",sum:{es:"Si falla, recibe el daño y es empujado 15 pies; si supera, la mitad y sin empuje. Gratis desde un impacto con los Puños del Cosmos, con 3d6 en vez de 6d6.",en:"On a failure, it takes the damage and is pushed 15 feet; on a success, half and no push. Free from a Fists of the Cosmos hit, with 3d6 instead of 6d6."}},
        {id:"sinkhole",n:"Gravity Sinkhole",l:4,c:"accion",r:{es:"30 pies (esfera de 20 pies de radio)",en:"30 feet (20-foot-radius sphere)"},sv:"FUE",half:1,dmg:"5d10",ty:"fuerza",sum:{es:"Si falla, recibe el daño y es arrastrado al centro; mitad si supera.",en:"On a failure, it takes the damage and is pulled to the center; half on a success."}},
        {id:"telekinesis",n:"Telekinesis",l:5,c:"accion",r:"",d:"10 minutos",conc:1,sv:"FUE",sum:{es:"Mueves una criatura (salvación de FUE: hasta 30 pies y restringida) o un objeto de hasta 450 kg.",en:"You move a creature (STR save: up to 30 feet and restrained) or an object weighing up to 1,000 pounds."}},
        {id:"fissure",n:"Gravity Fissure",l:6,c:"accion",r:{es:"120 pies (línea de 100×5 pies)",en:"120 feet (100×5-foot line)"},sv:"DES",half:1,dmg:"8d8",ty:"fuerza",sum:{es:"Si falla, recibe el daño y queda derribado; mitad si supera.",en:"On a failure, it takes the damage and is knocked prone; half on a success."}},
        {id:"reverse",n:"Reverse Gravity",l:7,c:"accion",r:{es:"Cilindro de 50 pies de radio y 100 de alto",en:"50-foot-radius, 100-foot-high cylinder"},d:"1 minuto",conc:1,sv:"DES",sum:{es:"Todo en el área cae hacia arriba; salvación de DES para agarrarse.",en:"Everything in the area falls upward; DEX save to grab hold of something."}},
        {id:"darkstar",n:"Dark Star",l:8,c:"accion",r:{es:"60 pies (esfera de 15 pies)",en:"60 feet (15-foot sphere)"},d:"1 minuto",conc:1,sv:"CON",half:1,dmg:"8d10",ty:"fuerza",rep:{c:"",l:{es:"Daño al terminar su turno",en:"Damage at the end of its turn"}},sum:{es:"Oscuridad y terreno difícil. Al aparecer, y cuando una criatura termina su turno dentro: salvación de CON o recibe el daño; mitad si supera.",en:"Darkness and difficult terrain. When it appears, and when a creature ends its turn inside: CON save or it takes the damage; half on a success."}},
        {id:"meteor",n:"Meteor Swarm",l:10,res:"meteoro",c:"accion",r:{es:"1 milla (4 esferas de 40 pies de radio)",en:"1 mile (four 40-foot-radius spheres)"},sv:"DES",half:1,dmg:"20d6",ty:"fuego",dmg2:"20d6",ty2:"contundente",sum:{es:"Usa todas las cargas. Mitad si supera.",en:"Uses all charges. Half on a success."}},
        {id:"despertar",n:{es:"Despertar: Campo de gravedad extrema",en:"Awakening: Extreme Gravity Field"},l:0,locked:1,c:"accion",r:{es:"Aura de 30 pies",en:"30-foot aura"},d:"1 minuto",sum:{es:"Todavía no desbloqueado. Velocidad a la mitad; salvación de FUE o 10d8 de fuerza y derribado. 1 vez cada 24 horas.",en:"Not unlocked yet. Speed halved; STR save or 10d8 force and knocked prone. Once every 24 hours."}}
      ]},
    role:{name:{es:"Navegante",en:"Navigator"},passive:{es:"Cartografía y mapeo",en:"Charting and Mapping"},
      desc:{es:"Dibuja mapas de los lugares que visitó y puede ayudar al timonel o al capitán a mantener el rumbo con una prueba.",en:"You map out the places you have visited and can help the helmsman or captain stay on course with a check."},
      tools:{es:"Naturaleza, Supervivencia, herramientas de cartógrafo y de navegante",en:"Nature, Survival, cartographer's tools and navigator's tools"}},
    weapons:{
      main:{name:{es:"Puños del Cosmos",en:"Fists of the Cosmos"},hit:7,dice:"1d12",mod:4,type:"contundente",abil:"FUE",melee:true,bruiser:true,pulse:true},
      claw:{name:{es:"Garra de Mink",en:"Mink Claw"},hit:7,dice:"1d6",mod:4,type:"contundente o cortante",abil:"FUE",melee:true,bruiser:true},
      pistol:{name:{es:"Pistola",en:"Pistol"},hit:3,dice:"1d10",mod:3,type:"perforante",ammo:"balas",abil:"DES",noProf:1},
      shock:{name:"Shocking Grasp",hit:4,dice:"2d8",mod:0,type:"rayo",melee:true,abil:"SAB",flat:1}
    },
    resources:[
      {id:"emocion",name:{es:"Emoción del combate",en:"Thrill of the Fight"},max:"=prof",rest:"long"},
      {id:"furia",name:{es:"Puntos de furia",en:"Fury Points"},max:"=fury",rest:"short"},
      {id:"sulong",name:"Sulong",max:1,rest:"long"},
      {id:"meteoro",name:"Meteor Swarm",max:1,rest:"long"}
    ],
    actions:[
      {cost:"accion",kind:"attack",w:"main",name:{es:"Puños del Cosmos",en:"Fists of the Cosmos"},note:{es:"Atacar: 2 golpes por acción · mágicos · al impactar, Pulse Wave gratis",en:"Attack: 2 attacks per action · magical · on a hit, free Pulse Wave"}},
      {cost:"accion",kind:"attack",w:"claw",name:{es:"Garra de Mink (sin arma)",en:"Mink Claw (unarmed)"},note:{es:"Mágico · al impactar puede intentar agarrar con acción adicional",en:"Magical · on a hit, you can try to grapple as a bonus action"}},
      {cost:"accion",kind:"attack",w:"pistol",name:{es:"Pistola",en:"Pistol"},note:{es:"Sin competencia · 30/120 pies · recarga · gasta 1 bala",en:"Not proficient · 30/120 feet · loading · uses 1 bullet"}},
      {cost:"accion",kind:"attack",w:"shock",cast:true,name:"Shocking Grasp",note:{es:"Truco (SAB) · usa la acción · el objetivo no puede usar reacciones hasta su siguiente turno",en:"Cantrip (WIS) · uses your action · the target can't take reactions until its next turn"}},
      {cost:"accion",kind:"transform",name:"Sulong",note:{es:"1 vez por descanso largo, solo con luna llena. Dura 10 minutos o hasta que lo termines con acción adicional; al terminar ganas 1 nivel de agotamiento",en:"Once per long rest, only under a full moon. Lasts 10 minutes or until you end it as a bonus action; when it ends you gain 1 level of exhaustion"}},
      {cost:"adicional",kind:"attack",w:"main",offhand:true,req:{es:"Recuerda: Scrapper requiere haber usado la acción de Atacar.",en:"Remember: Scrapper requires having taken the Attack action."},name:{es:"Scrapper: Puños del Cosmos",en:"Scrapper: Fists of the Cosmos"},note:{es:"Tras la acción de Atacar: un golpe con los guanteletes (cuenta para Pulse Wave) o un agarre",en:"After the Attack action: one strike with the gauntlets (counts for Pulse Wave) or a grapple"}},
      {cost:"adicional",kind:"frenzy",name:{es:"Emoción del combate",en:"Thrill of the Fight"},note:{es:"Frenesí de 1 minuto: +{prof} de daño con Puños y golpes sin arma, resistencia a contundente, perforante y cortante, ventaja en pruebas y salvaciones de FUE. Al entrar recuperas 1 punto de furia",en:"1-minute frenzy: +{prof} damage with Fists and unarmed strikes, resistance to bludgeoning, piercing and slashing, advantage on STR checks and saving throws. When you enter it you regain 1 fury point"}},
      {cost:"adicional",kind:"use",dur:"until:frenzy",name:{es:"Hazlo caer",en:"Bring Him Down"},only:"frenzy",once:"caer",perFrenzy:true,note:{es:"Black Fist: los enemigos a 15 pies tienen desventaja al atacar a otros que no seas tú, hasta que termine la Emoción del combate. 1 vez por Emoción",en:"Black Fist Style: enemies within 15 feet have disadvantage on attacks against anyone but you until Thrill of the Fight ends. Once per Thrill of the Fight"}},
      {cost:"adicional",kind:"muscle",haki:true,hakiId:"armamentCoatedMuscles",onHit:1,name:{es:"Músculos recubiertos de Haki",en:"Armament-Coated Muscles"},only:"frenzy",note:{es:"Black Fist: hasta el inicio de tu siguiente turno, elige defensa (−{CON} al daño de cada golpe, salvo fuerza y psíquico) o ataque (+{ceil(CON/2)} al ataque y +{ceil(CON/2)} al daño con Puños y golpes sin arma)",en:"Black Fist Style: until the start of your next turn, choose defense (−{CON} to each hit's damage, except force and psychic) or attack (+{ceil(CON/2)} to attack and +{ceil(CON/2)} to damage with Fists and unarmed strikes)"}},
      {cost:"reaccion",kind:"temproll",name:{es:"Sangre por músculo",en:"Blood for Brawn"},once:"sangre",trigger:"half",temp:"{scrap}+{lvl}",refill:"furia",note:{es:"Al quedar con la mitad de tus PV o menos: ganas PV temporales y recuperas todos los puntos de furia. 1 vez por descanso corto o largo",en:"When you drop to half your hit points or less: you gain temporary hit points and regain all fury points. Once per short or long rest"}},
      {cost:"reaccion",kind:"attack",w:"main",on:"leave",name:{es:"Ataque de oportunidad",en:"Opportunity Attack"},note:{es:"Cuando un enemigo sale de tu alcance",en:"When an enemy leaves your reach"}},
      {cost:"gratis",kind:"toggle",flag:"rampage",name:{es:"Ataque temerario",en:"Rampage"},note:{es:"Este turno tienes ventaja en tus ataques cuerpo a cuerpo; los ataques contra ti tienen ventaja hasta tu siguiente turno",en:"This turn you have advantage on melee weapon attack rolls; attack rolls against you have advantage until your next turn"}},
      {cost:"gratis",kind:"temproll",name:{es:"Postura de hierro",en:"Iron Stance"},only:"frenzy",perTurn:"iron",temp:"{scrap}",note:{es:"Black Fist, en frenesí: al inicio de cada turno ganas PV temporales",en:"Black Fist Style, while frenzied: at the start of each turn you gain temporary hit points"}},
      {cost:"gratis",kind:"stay1",name:{es:"Resiliencia del carroñero",en:"Scavenger Resilience"},once:"carronero",long:true,trigger:"zero",note:{es:"Mink: si llegas a 0 PV sin morir, quedas en 1 PV. 1 vez por descanso largo",en:"Mink: if you drop to 0 hit points without being killed outright, you drop to 1 hit point instead. Once per long rest"}},
      {cost:"fuera",role:true,kind:"use",name:{es:"Rastrear tormenta",en:"Storm Tracking"},note:{es:"El DM puede avisarte de climas peligrosos si superas una prueba. Si no hay ruta segura, el DM decide el resultado. Sin límite de usos",en:"The DM may warn you of dangerous weather if you succeed on a check. If there's no safe route, the DM decides the outcome. No usage limit"}}
    ]
  },
  sungsopp:{
    name:"Sungsopp", bounty:"", sub:{es:"Rogue · Duelista Danzante · Nivel {lvl} · Humano · Ladrón",en:"Rogue · Dancing Duelist · Level {lvl} · Human · Thief"},
    haki:["enhancedStrike","auraDetection","farSight","predictOutcome"],hakiFrom:{enhancedStrike:"up"},
    inv:{money:8125,items:[{w:"main",eq:1},{w:"ojo",eq:1},{w:"espada",eq:1},{w:"ballesta",eq:1},{k:"virotes",n:{es:"Virotes",en:"Bolts"},q:20},{w:"daga",n:{es:"Dagas",en:"Daggers"},q:2,eq:1},{n:{es:"Herramientas de ladrón",en:"Thieves' tools"},q:1},{n:{es:"Paquete de ladrón",en:"Burglar's pack"},q:1},{n:{es:"Libros",en:"Books"},q:1},{n:{es:"Comidas",en:"Meals"},q:2},{n:{es:"Joyas",en:"Jewels"},q:4}]},
    cls:"rogue", sc:"dancingDuelist", scores:{FUE:11,DES:18,CON:13,INT:11,SAB:11,CAR:18}, tags:["race:human","fruit","armor:light","feat:slingKing"],
    level:7, prof:3, ac:15, acDex:true, maxHp:42, init:4, speed:{es:"30 pies",en:"30 feet"},
    critMin:20, attacksPerAction:1,
    saves:{FUE:[0,0],DES:[7,1],CON:[1,0],INT:[0,0],SAB:[0,0],CAR:[7,1]},
    abil:{FUE:0,DES:4,CON:1,INT:0,SAB:0,CAR:4},
    skills:{acrobacias:1,engano:1,intimidacion:1,interpretacion:2,persuasion:2,juegoManos:2,sigilo:2},
    passive:{es:"Evasión: en salvaciones de DES de mitad de daño, 0 si supera y la mitad si falla. Jerga de ladrones. Visión del tirador: con el Ojo del Horizonte, los disparos a más de 25 pies no revelan su posición si estaba oculto. Competencias: armas simples, pistolas, estoques, herramientas de ladrón y utensilios de cocina.",
      en:"Evasion: on DEX saving throws for half damage, 0 on a success and half on a failure. Thieves' Cant. Marksman's Sight: with the Eye of the Horizon, shots beyond 25 feet don't reveal your position if you were hidden. Proficiencies: simple weapons, pistols, rapiers, thieves' tools and cook's utensils."},
    rerolls:[{res:"predecir",name:{es:"Predecir el resultado",en:"Predict Outcome"},react:true}],
    sneak:{name:{es:"Ataque furtivo",en:"Sneak Attack"},dice:"{sneak}",cond:{es:"solo si tenías ventaja o un aliado estaba a 5 pies del objetivo (y sin desventaja).",en:"only if you had advantage or an ally was within 5 feet of the target (and you didn't have disadvantage)."}},
    stage:{name:{es:"Escenario de batalla",en:"Stage of Battle"},dmg:"1d6",ac:2},
    flow:[{name:{es:"Tango giratorio",en:"Spinning Tango"},note:{es:"te mueves 10 pies sin provocar ataques de oportunidad; si terminas a 5 pies de una criatura, +1 a tu siguiente ataque contra ella este turno.",en:"you move 10 feet without provoking opportunity attacks; if you end within 5 feet of a creature, +1 to your next attack against it this turn."}},
      {name:{es:"Distracción",en:"Distracting Tap Dance"},note:{es:"una criatura a 5 pies: el siguiente ataque contra ella de otra criatura, antes de tu próximo turno, tiene ventaja.",en:"one creature within 5 feet: the next attack roll against it by another creature, before your next turn, has advantage."}},
      {name:{es:"Asombro",en:"Awe-Struck"},note:{es:"un ataque cuerpo a cuerpo; si impacta y el objetivo se concentra, pierde la concentración.",en:"one melee attack; on a hit, if the target is concentrating, its concentration ends."}}],
    itemsName:"Pop Greens",itemsDc:"=8+prof+DES",itemsNote:{es:"se disparan con la resortera",en:"fired with the slingshot"},itemsFill:{es:"Cosechar (llenar todos a 2)",en:"Harvest (fill all to 2)"},
    items:[
      {id:"bambu",n:{es:"Trampa Bambu-Bind",en:"Bambu-Bind Trap"},c:"accion",start:1,max:2,sv:"DES",svTxt:{es:"Si falla, velocidad 0 hasta su próximo turno",en:"On a failure, speed 0 until its next turn"},sum:{es:"Radio de 10 pies. Las enredaderas tienen CA 12 y 17 PV.",en:"10-foot radius. The vines have AC 12 and 17 HP."}},
      {id:"wolf",n:"Impact Wolf",c:"accion",start:1,max:2,sv:"FUE",half:1,dmg:"2d8",ty:"contundente",sum:{es:"Si falla, recibe el daño y es empujado 20 pies; si supera, la mitad y sin empuje.",en:"On a failure, it takes the damage and is pushed 20 feet; on a success, half and no push."}},
      {id:"devil",n:"Devil Pop Green",c:"accion",start:1,max:2,sv:"CON",dmg:"3d6",ty:"perforante",svTxt:{es:"Recibe el daño igual; si falla, sangra",en:"It takes the damage anyway; on a failure, it bleeds"},sum:{es:"Sangrado: 1d6 al inicio de su turno durante 3 turnos (puede gastar una acción para detenerlo).",en:"Bleeding: 1d6 at the start of its turn for 3 turns (it can spend an action to stop it)."}},
      {id:"sleep",n:"Sleep Grass",c:"accion",start:1,max:2,sv:"CON",svTxt:{es:"Si falla, inconsciente 1 minuto",en:"On a failure, unconscious for 1 minute"},sum:{es:"Radio de 15 pies. Despierta al recibir daño o si lo despiertan con una acción.",en:"15-foot radius. It wakes up if it takes damage or if someone uses an action to wake it."}},
      {id:"skull",n:"Skull Blast Grass",c:"accion",start:1,max:2,sv:"DES",half:1,dmg:"4d6",ty:"fuego",sum:{es:"Radio de 10 pies. Prende objetos no mágicos.",en:"10-foot radius. It ignites nonmagical objects."}},
      {id:"rafflesia",n:"Green Star: Rafflesia",c:"accion",start:1,max:2,sv:"CON",svTxt:{es:"Si falla, envenenado 2 turnos",en:"On a failure, poisoned for 2 turns"},sum:{es:"20 pies (6 m). Envenenado: desventaja en ataques.",en:"20 feet. Poisoned: disadvantage on attack rolls."}},
      {id:"trampolin",n:"Trampolin Grass",c:"reaccion",start:1,max:2,sum:{es:"Reacción o acción: un aliado se mueve 20 pies extra sin provocar ataques, o reduce a 0 el daño de una caída.",en:"Reaction or action: an ally moves 20 extra feet without provoking attacks, or a fall deals 0 damage."}},
      {id:"vine",n:"Carnivorous Vine Wall",c:"accion",start:1,max:2,dmg:"2d6",ty:"perforante",sum:{es:"Muro de 20×10 pies: terreno difícil; 2d6 perforante por turno a quien lo atraviese.",en:"20×10-foot wall: difficult terrain; 2d6 piercing per turn to anyone who crosses it."}},
      {id:"meteor",n:"Green Star: Meteor Plant",c:"accion",start:1,max:2,sv:"FUE o DES",half:1,dmg:"5d6",ty:"contundente",sum:{es:"Si falla, recibe el daño y queda derribado; mitad si supera.",en:"On a failure, it takes the damage and is knocked prone; half on a success."}}
    ],
    fruit:{name:{es:"Saru Saru no Mi, modelo Ape",en:"Saru Saru no Mi, Model: Ape"},strengthen:0,noCharges:true,
      seaLabel:{es:"Agua o kairoseki",en:"Water or seastone"},seaHint:{es:"Tócalo si estás en el agua o en contacto con kairoseki: te devuelven a forma humana.",en:"Tap it if you're in water or touching seastone: they return you to human form."},
      seaNote:{es:"Agua o kairoseki: vuelves a forma humana y no puedes transformarte. No puedes nadar.",en:"Water or seastone: you return to human form and can't transform. You can't swim."},
      passive:{es:"Zoan, rara. Sin cargas: cada forma tiene sus usos por descanso largo y dura hasta {ceil(lvl/2)} horas. Revierte con acción adicional, al quedar inconsciente o incapacitado, al tocar agua o kairoseki, o al llegar a 0 PV.",
        en:"Zoan, rare. No charges: each form has its own uses per long rest and lasts up to {ceil(lvl/2)} hours. You revert as a bonus action, when unconscious or incapacitated, when touching water or seastone, or at 0 hit points."},
      weapons:{},free:[],tech:[]},
    /* Formas Zoan: la bestia tiene PV, CA y ataques propios; la híbrida cambia FUE/DES/CON y elige 2 opciones */
    forms:{
      beast:{name:{es:"Forma bestia",en:"Beast Form"},hp:"=6*lvl",ac:12,apa:2,hideAttacks:true,endCost:"adicional",
        bar:{es:"PV propios {6*lvl} · CA 12 · velocidad 30, trepar 30 · FUE 16, DES 14, CON 14 · mantiene habilidades y salvaciones",en:"Own HP {6*lvl} · AC 12 · speed 30, climb 30 · STR 16, DEX 14, CON 14 · keeps skills and saving throws"}},
      hybrid:{name:{es:"Forma híbrida",en:"Hybrid Form"},scores:{FUE:14,DES:20,CON:15},pick:2,endCost:"adicional",bar:{es:"FUE 14, DES 20, CON 15",en:"STR 14, DEX 20, CON 15"},
        opts:[{id:"climb",n:{es:"Trepar 30 pies",en:"Climb 30 feet"}},{id:"fist",n:{es:"Puño de simio",en:"Ape Fist"}},{id:"rock",n:{es:"Lanzar roca",en:"Throw Rock"}},{id:"boostFUE",n:{es:"+2 a FUE",en:"+2 STR"}},{id:"boostDES",n:{es:"+2 a DES",en:"+2 DEX"}},{id:"boostCON",n:{es:"+2 a CON",en:"+2 CON"}}]}},
    /* Mascota: Fluffy (cerbero). Números dados por el DM */
    companion:{name:"Fluffy",kind:{es:"Cerbero",en:"Cerberus"},hp:68,ac:15,dc:17,atk:11,heads:3,headDmg:56,init:3,
      def:[{k:"imm",on:"fuego veneno",src:"Fluffy"},{k:"res",on:"frío",src:"Fluffy"},{k:"res",on:"contundente perforante cortante",nm:1,src:"Fluffy"}],
      tfName:{es:"Transformar (1 acción)",en:"Transform (1 action)"},tfNote:{es:"Fluffy gasta 1 acción para transformarse o volver.",en:"Fluffy spends 1 action to transform or turn back."},
      attacks:[
        {id:"bite",n:{es:"Multiataque: mordiscos",en:"Multiattack: Bites"},multi:"heads",atk:1,dmg:"1d8+7",ty:"perforante",dmg2:"3d6",ty2:"fuego",sum:{es:"Un mordisco por cada cabeza viva",en:"One bite per living head"}},
        {id:"ray",n:{es:"Rayo de fuego",en:"Fire Ray"},atk:1,r:"30/90 pies",dmg:"6d6",ty:"fuego",sum:{es:"Ataque a distancia",en:"Ranged attack"}},
        {id:"breath",n:{es:"Aliento de fuego",en:"Fire Breath"},res:"aliento",r:{es:"Cono de 15 pies",en:"15-foot cone"},sv:"DES",half:1,dmg:"10d6",ty:"fuego",sum:{es:"Mitad si supera · 3 por descanso corto o largo",en:"Half on a success · 3 per short or long rest"}}]},
    role:{name:{es:"Capitán",en:"Captain"},passive:{es:"Carisma de capitán",en:"Captain's Charisma"},desc:{es:"Tiene la última palabra en las decisiones del grupo.",en:"You have the last say in any group decision."},tools:{es:"Intimidación y Persuasión",en:"Intimidation and Persuasion"}},
    weapons:{
      main:{name:{es:"Riqueza",en:"Wealth"},hit:9,dice:"2d6",mod:6,type:"perforante",extra:"1d6",extraType:"oscuridad",finesse:true,melee:true,sneak:true,abil:"DES"},
      ojo:{name:{es:"Ojo del Horizonte",en:"Eye of the Horizon"},hit:8,dice:"1d8",mod:4,type:"contundente",ranged:true,sneak:true,abil:"DES",still:{name:{es:"Impacto calculado",en:"Calculated Shot"},hit:2,dmg:"1d6"}},
      espada:{name:{es:"Espada corta",en:"Shortsword"},hit:7,dice:"1d8",mod:4,type:"perforante",finesse:true,melee:true,sneak:true,abil:"DES"},
      daga:{name:{es:"Daga común",en:"Common Dagger"},hit:7,dice:"1d6",mod:4,type:"perforante",finesse:true,melee:true,sneak:true,abil:"DES"},
      ballesta:{name:{es:"Ballesta corta",en:"Short Crossbow"},hit:7,dice:"1d8",mod:4,type:"perforante",ranged:true,sneak:true,abil:"DES",ammo:"virotes"},
      bpuno:{name:{es:"Puñetazo",en:"Punch"},hit:6,dice:"2d8",mod:3,type:"contundente",melee:true,fixed:1},
      broca:{name:{es:"Roca",en:"Rock"},hit:6,dice:"2d8",mod:3,type:"contundente",ranged:true,fixed:1},
      hpuno:{name:{es:"Puño de simio",en:"Ape Fist"},hit:3,dice:"2d8",mod:0,type:"contundente",melee:true,abil:"FUE"},
      hroca:{name:{es:"Roca",en:"Rock"},hit:3,dice:"2d8",mod:0,type:"contundente",ranged:true,abil:"FUE"},
      /* Fama: gemela de Riqueza (mismos números, ver personajes/sungsopp.md). Solo cuenta si está en el inventario (needW) */
      fama:{name:{es:"Fama",en:"Fame"},hit:9,dice:"2d6",mod:6,type:"perforante",extra:"1d6",extraType:"oscuridad",finesse:true,melee:true,sneak:true,abil:"DES",light:true}
    },
    resources:[
      {id:"paso",name:{es:"Paso del trueno",en:"Thunder Step"},max:1,rest:"short"},
      {id:"vista",name:{es:"Vista lejana",en:"Far Sight"},max:"=prof",rest:"short"},
      {id:"predecir",name:{es:"Predecir el resultado",en:"Predict Outcome"},max:"=prof",rest:"short"},
      {id:"bestia",name:{es:"Forma bestia",en:"Beast Form"},max:2,rest:"long"},
      {id:"hibrida",name:{es:"Forma híbrida",en:"Hybrid Form"},max:"=prof",rest:"long"},
      {id:"aliento",name:{es:"Aliento de fuego (Fluffy)",en:"Fire Breath (Fluffy)"},max:3,rest:"short",pet:true},
      {id:"colmillo",name:{es:"Colmillo Cruzado",en:"Crossed Fang"},max:1,rest:"short"}
    ],
    actions:[
      {cost:"accion",kind:"attack",w:"main",name:{es:"Riqueza",en:"Wealth"},note:{es:"Daga sutil, ligera, +2 mágica · +1d6 de oscuridad",en:"Finesse, light dagger, +2 magic · +1d6 darkness"}},
      {cost:"accion",kind:"attack",w:"ojo",name:{es:"Ojo del Horizonte",en:"Eye of the Horizon"},note:{es:"Resortera, 25/120 pies · Impacto calculado si no te moviste",en:"Slingshot, 25/120 feet · Calculated Shot if you haven't moved"}},
      {cost:"accion",kind:"attack",w:"espada",name:{es:"Espada corta",en:"Shortsword"},note:{es:"Sutil",en:"Finesse"}},
      {cost:"accion",kind:"attack",w:"daga",name:{es:"Daga común",en:"Common Dagger"},note:{es:"Sutil · arrojadiza 20/60 pies",en:"Finesse · thrown 20/60 feet"}},
      {cost:"accion",kind:"attack",w:"ballesta",name:{es:"Ballesta corta",en:"Short Crossbow"},note:{es:"A distancia · gasta 1 virote",en:"Ranged · uses 1 bolt"}},
      {cost:"accion",kind:"attack",w:"main",vortex:true,perTurn:"vortex",name:"Vortex Strike",note:{es:"Una vez por turno, en lugar de un ataque cuerpo a cuerpo: una tirada con desventaja contra todas las criaturas a 5 pies",en:"Once per turn, instead of a melee attack: one roll with disadvantage against every creature within 5 feet"}},
      {cost:"accion",kind:"dash",name:{es:"Paso del trueno",en:"Thunder Step"},res:"paso",dc:15,save:"CON",dmg:"3d10",type:"trueno",half:true,note:{es:"Riqueza: te teletransportas hasta 90 pies a un espacio libre que veas; cada criatura a 5 pies del lugar que dejaste hace la salvación. El estruendo se oye a 90 m",en:"Wealth: you teleport up to 90 feet to an unoccupied space you can see; each creature within 5 feet of the space you left makes the save. The boom can be heard 300 feet away"}},
      {cost:"accion",kind:"use",haki:true,hakiId:"auraDetection",name:{es:"Detección de aura",en:"Aura Detection"},note:{es:"Haki de Observación: detectas Haki y frutas a 120 pies",en:"Observation Haki: you detect Haki and Devil Fruits within 120 feet"}},
      {cost:"accion",kind:"form",form:"beast",res:"bestia",fruitAct:true,name:{es:"Forma bestia",en:"Beast Form"},note:{es:"Acción, 2 por descanso largo, hasta {ceil(lvl/2)} horas. PV propios {6*lvl}, CA 12, multiataque de 2 puñetazos. Al volver recuperas tus PV de antes; si llegó a 0, el daño sobrante pasa a tu forma humana",en:"Action, 2 per long rest, up to {ceil(lvl/2)} hours. Own HP {6*lvl}, AC 12, multiattack of 2 punches. When you revert you get your previous HP back; if it dropped to 0, the leftover damage carries over to your human form"}},
      {cost:"accion",kind:"form",form:"hybrid",res:"hibrida",fruitAct:true,name:{es:"Forma híbrida",en:"Hybrid Form"},note:{es:"Acción, {prof} por descanso largo, hasta {ceil(lvl/2)} horas. FUE 14, DES 20, CON 15 y 2 opciones a elegir",en:"Action, {prof} per long rest, up to {ceil(lvl/2)} hours. STR 14, DEX 20, CON 15 and 2 options to choose"}},
      {cost:"accion",kind:"attack",w:"bpuno",form:"beast",name:{es:"Puñetazo",en:"Punch"},note:{es:"Multiataque: 2 puñetazos por acción",en:"Multiattack: 2 punches per action"}},
      {cost:"accion",kind:"attack",w:"broca",form:"beast",cast:true,name:{es:"Lanzar roca",en:"Throw Rock"},note:{es:"25/50 pies",en:"25/50 feet"}},
      {cost:"accion",kind:"attack",w:"hpuno",form:"hybrid",opt:"fist",name:{es:"Puño de simio",en:"Ape Fist"},note:{es:"Golpe sin arma con competencia, 2d8 + FUE",en:"Unarmed strike with proficiency, 2d8 + STR"}},
      {cost:"accion",kind:"attack",w:"hroca",form:"hybrid",opt:"rock",cast:true,name:{es:"Lanzar roca",en:"Throw Rock"},note:{es:"2d8 + FUE, 25/50 pies",en:"2d8 + STR, 25/50 feet"}},
      {cost:"adicional",kind:"use",name:{es:"Acción astuta: Correr",en:"Cunning Action: Dash"},note:{es:"Te mueves otra vez tu velocidad",en:"You move your speed again"}},
      {cost:"adicional",kind:"use",name:{es:"Acción astuta: Destrabarse",en:"Cunning Action: Disengage"},note:{es:"Tu movimiento no provoca ataques de oportunidad este turno",en:"Your movement doesn't provoke opportunity attacks this turn"}},
      {cost:"adicional",kind:"use",name:{es:"Acción astuta: Esconderse",en:"Cunning Action: Hide"},note:{es:"Haces una prueba de Sigilo para esconderte",en:"You make a Stealth check to hide"}},
      {cost:"adicional",kind:"toggle",flag:"aim",needs:"still",advNext:true,name:{es:"Puntería firme",en:"Steady Aim"},note:{es:"Ventaja en tu siguiente ataque de este turno; tu velocidad queda en 0. Requiere no haberte movido",en:"Advantage on your next attack this turn; your speed becomes 0. Requires not having moved"}},
      {cost:"adicional",kind:"toggle",haki:true,hakiId:"farSight",flag:"far",res:"vista",advNext:true,ranged:true,name:{es:"Vista lejana",en:"Far Sight"},note:{es:"Haki: ventaja en tu siguiente ataque a distancia, o el triple de alcance",en:"Haki: advantage on your next ranged attack, or triple range"}},
      {cost:"reaccion",kind:"halve",onHit:1,name:{es:"Esquiva asombrosa",en:"Uncanny Dodge"},note:{es:"Un atacante que ves te impacta: recibes la mitad del daño de ese ataque",en:"An attacker you can see hits you: you take half the damage from that attack"}},
      {cost:"reaccion",kind:"use",haki:true,hakiId:"predictOutcome",on:"allyRoll",name:{es:"Predecir el resultado",en:"Predict Outcome"},res:"predecir",note:{es:"Tú o un aliado a 30 pies vuelve a tirar un d20 ya visto el resultado",en:"You or an ally within 30 feet rerolls a d20 after seeing the result"}},
      {cost:"reaccion",kind:"attack",w:"main",on:"leave",name:{es:"Ataque de oportunidad",en:"Opportunity Attack"},note:{es:"Cuando un enemigo sale de tu alcance",en:"When an enemy leaves your reach"}},
      {cost:"gratis",kind:"toggle",flag:"still",name:{es:"No me he movido",en:"I Haven't Moved"},note:{es:"Activa Puntería firme y el Impacto calculado del Ojo del Horizonte (+2 al ataque y +1d6 en el primer disparo). Se reinicia con Nuevo turno",en:"Enables Steady Aim and the Eye of the Horizon's Calculated Shot (+2 to attack and +1d6 on the first shot). Resets with New Turn"}},
      {cost:"gratis",kind:"info",haki:true,hakiId:"enhancedStrike",name:{es:"Golpe mejorado",en:"Enhanced Strike"},note:{es:"Haki de Armadura, pasivo: el dado base de tus ataques con arma sube un tamaño (máximo d12), en todos los ataques. Ya está en tus armas. No cambia los dados de Haki ni de clase (Ataque furtivo, la oscuridad de Riqueza, Impacto calculado, Escenario de batalla) ni la forma Zoan",en:"Armament Haki, passive: the base die of your weapon attacks goes up one size (max d12), on every attack. It's already in your weapons. It doesn't change Haki or class dice (Sneak Attack, Wealth's darkness, Calculated Shot, Stage of Battle) or the Zoan form"}},
      {cost:"accion",role:true,kind:"group",dur:10,name:{es:"Orden del capitán",en:"Captain's Order"},shout:1,fx:{es:"Aliados a 60 pies: ganan PV temporales, se mueven media velocidad y eligen contraatacar o +2 al daño",en:"Allies within 60 feet: gain temporary HP, move half their speed and choose to strike back or +2 damage"},once:"orden",temp:"=lvl+prof",
        msg:{es:"Aliados a 60 pies que te vean u oigan: pueden moverse la mitad de su velocidad como reacción sin provocar ataques de oportunidad, y eligen entre un ataque de oportunidad si un enemigo entra en su alcance o +2 al daño de su siguiente ataque exitoso en el próximo minuto. Todos ganan {lvl+prof} PV temporales.",
          en:"Allies within 60 feet who can see or hear you: they can move half their speed as a reaction without provoking opportunity attacks, and they choose between an opportunity attack if an enemy enters their reach or +2 damage on their next successful attack within the next minute. Everyone gains {lvl+prof} temporary hit points."},
        note:{es:"aliados a 60 pies se mueven, eligen un beneficio y ganan {lvl+prof} PV temporales. Una vez por descanso corto o largo",en:"Allies within 60 feet move, choose a benefit and gain {lvl+prof} temporary hit points. Once per short or long rest"}},
      {cost:"adicional",kind:"attack",w:"fama",offhand:true,twf:true,needW:"fama",name:{es:"Fama",en:"Fame"},note:{es:"Segunda arma (acción adicional) · requiere haber usado la acción de Atacar · sin tu DES al daño",en:"Off hand (bonus action) · requires having taken the Attack action · no DEX to the damage"}},
      {cost:"adicional",kind:"fang",needW:"fama",both:["main","fama"],res:"colmillo",name:{es:"Colmillo Cruzado",en:"Crossed Fang"},
        note:{es:"En lugar del ataque con la segunda arma, tras la acción de Atacar: un ataque con las dos dagas · 4d4 + 4 perforante + 2d4 de oscuridad + 2 × DES · Ataque furtivo sin requisitos y con el doble de dados · crítico con 19–20",
          en:"Instead of the off-hand attack, after the Attack action: one attack with both daggers · 4d4 + 4 piercing + 2d4 darkness + 2 × DEX · Sneak Attack with no requirements and double the dice · critical on 19–20"}}
    ]
  },
  /* Solo para probar la subida de nivel: Guerrero sin subclase, características en 10, sin acciones y un garrote (Contraataque necesita arma principal) */
  ryuga:{
    name:"Ryuga", bounty:"", sub:{es:"Bruiser · Eastern Dragon · Nivel {lvl} · Oni · Ermitaño",en:"Bruiser · Eastern Dragon Style · Level {lvl} · Oni · Hermit"},
    haki:["auraOfLife","forceOfWill"], hakiDc:14,
    inv:{money:50000,items:[{w:"main",eq:1},{w:"axe",eq:1},{w:"bow",eq:1},{k:"flechas",n:{es:"Flechas",en:"Arrows"},q:15},{n:{es:"Paquete de pirata",en:"Pirate's pack"},q:1},{n:{es:"Útiles de cervecero",en:"Brewer's supplies"},q:1},{n:{es:"Kit de herborista",en:"Herbalism kit"},q:1},{n:"Bitecore",q:1,note:{es:"Sin descripción todavía",en:"No description yet"}},{w:"coloso",eq:1}]},
    cls:"bruiser", sc:"easternDragon", furyKnown:["brace","focused","unbending"], scores:{FUE:20,DES:18,CON:20,INT:10,SAB:11,CAR:14}, tags:["race:oni","bg:hermit","armor:heavy"],
    level:7, prof:3, ac:19, maxHp:89, init:4, speed:{es:"45 pies",en:"45 feet"},
    critMin:20, attacksPerAction:"=apa",
    saves:{FUE:[8,1],DES:[4,0],CON:[8,1],INT:[0,0],SAB:[0,0],CAR:[2,0]},
    abil:{FUE:5,DES:4,CON:5,INT:0,SAB:0,CAR:2},
    skills:{atletismo:1,intimidacion:1,persuasion:1,medicina:1,religion:1},
    passive:{es:"Oni, tamaño Grande. Resiliencia demoníaca: resistencia al fuego y al veneno. Alcance de gigante: en tu turno, tus ataques cuerpo a cuerpo tienen 5 pies más de alcance. CD de furia {8+prof+CON}; con al menos 1 punto de furia, ventaja en salvaciones de CON contra trampas, conjuros, veneno, enfermedad y alientos. Asalto espiritual: tus golpes sin arma y armas de Bruiser son mágicos. Honestidad duradera: +{ceil(lvl/4)} a Persuasión al decir la verdad sobre tus motivos.",
      en:"Oni, Large size. Demonic Resilience: resistance to fire and poison. Giant's Reach: on your turn, your melee attacks have 5 more feet of reach. Fury save DC {8+prof+CON}; with at least 1 fury point, advantage on CON saving throws against traps, spells, poison, disease and breath attacks. Spirit Assault: your unarmed strikes and bruiser weapons are magical. Enduring Honesty: +{ceil(lvl/4)} to Persuasion when telling the truth about your motives."},
    def:[{k:"res",on:"fuego veneno",src:{es:"Resiliencia demoníaca",en:"Demonic Resilience"}},{k:"res",on:"contundente perforante cortante",only:"frenzy",src:{es:"Emoción del combate",en:"Thrill of the Fight"}}],
    frenzy:{name:{es:"Emoción del combate",en:"Thrill of the Fight"},label:{es:"En frenesí",en:"Frenzied"},res:"emocion",dmg:"=prof",fury:"furia",dmgNote:{es:"Kanabo y golpes sin arma",en:"Kanabo and unarmed strikes"},
      bar:{es:"+{prof} de daño (kanabo y sin arma) · resiste contundente, perforante y cortante · ventaja en FUE",en:"+{prof} damage (kanabo and unarmed) · resistance to bludgeoning, piercing and slashing · advantage on STR"},
      note:{es:"Dura 1 minuto. Termina si quedas inconsciente o si terminas tu turno sin haber atacado ni recibido daño desde tu último turno.",en:"Lasts 1 minute. It ends if you are knocked unconscious or if your turn ends without having attacked or taken damage since your last turn."}},
    /* Postura del dragón: tras impactar con un arma dragon:true se elige el tipo de daño; fuego, frío o rayo suman bonus */
    dragon:{name:{es:"Postura del dragón",en:"Dragon Stance"},bonus:"=prof"},
    weapons:{
      main:{name:"Kanabo",hit:8,dice:"1d12",mod:5,type:"contundente",abil:"FUE",melee:true,bruiser:true,dragon:true},
      fist:{name:{es:"Golpe sin arma",en:"Unarmed Strike"},hit:8,dice:"{scrap}",mod:5,type:"contundente",abil:"FUE",melee:true,bruiser:true,dragon:true},
      axe:{name:{es:"Gran hacha",en:"Greataxe"},hit:8,dice:"1d12",mod:5,type:"cortante",abil:"FUE",melee:true},
      bow:{name:{es:"Gran arco",en:"Greatbow"},hit:7,dice:"2d6",mod:4,type:"perforante",abil:"DES",ranged:true,ammo:"flechas"},
      /* Hoja del Coloso (ver personajes/ryuga-hoja-coloso.md): los dados dependen de la euforia (wOf → euWeapon); cuenta como arma de Bruiser */
      coloso:{name:{es:"Hoja del Coloso",en:"Colossus Blade"},hit:8,dice:"1d10",mod:5,type:"radiante",abil:"FUE",melee:true,bruiser:true,dragon:true,blade:true}
    },
    resources:[
      {id:"emocion",name:{es:"Emoción del combate",en:"Thrill of the Fight"},max:"=prof",rest:"long"},
      {id:"furia",name:{es:"Puntos de furia",en:"Fury Points"},max:"=fury",rest:"short"},
      {id:"nube",name:{es:"Paso de nube",en:"Cloud Walk"},max:"=prof",rest:"short"},
      {id:"presencia",name:{es:"Presencia aterradora",en:"Terrifying Presence"},max:1,rest:"long"},
      {id:"aura",name:{es:"Aura de vida",en:"Aura of Life"},max:"=prof",rest:"long"},
      {id:"fvol",name:{es:"Fuerza de voluntad",en:"Force of Will"},max:1,rest:"short"},
      {id:"caut",name:{es:"Cauterizar",en:"Cauterize"},max:"=prof",rest:"long"},
      {id:"dest",name:{es:"Destello",en:"Flare"},max:1,rest:"short"},
      {id:"bloq",name:{es:"Bloqueo de energía",en:"Energy Block"},max:"=prof",rest:"long"},
      {id:"colosal",name:{es:"Hoja colosal",en:"Colossal Blade"},max:1,rest:"long"}
    ],
    actions:[
      {cost:"accion",kind:"attack",w:"main",name:"Kanabo",note:{es:"Atacar: 2 golpes por acción · arma de Bruiser, mágica · pesada, a dos manos · al impactar, Postura del dragón",en:"Attack: 2 attacks per action · bruiser weapon, magical · heavy, two-handed · on a hit, Dragon Stance"}},
      {cost:"accion",kind:"attack",w:"fist",name:{es:"Golpe sin arma",en:"Unarmed Strike"},note:{es:"Mágico · dado Scrapper · al impactar, Postura del dragón",en:"Magical · Scrapper die · on a hit, Dragon Stance"}},
      {cost:"accion",kind:"attack",w:"axe",name:{es:"Gran hacha",en:"Greataxe"},note:{es:"No es arma de Bruiser: sin el bono de Emoción del combate ni Postura del dragón · pesada, a dos manos",en:"Not a bruiser weapon: no Thrill of the Fight bonus or Dragon Stance · heavy, two-handed"}},
      {cost:"accion",kind:"attack",w:"bow",name:{es:"Gran arco",en:"Greatbow"},note:{es:"150/600 pies · pesada, a dos manos · gasta 1 flecha",en:"150/600 feet · heavy, two-handed · uses 1 arrow"}},
      {cost:"accion",kind:"dash",atkSlot:true,name:{es:"Aliento oriental",en:"Eastern Breath"},dc:"=8+prof+CON",save:"DES",dmg:"{scrap}+{scrap}",type:"fuego, frío o rayo",half:true,note:{es:"Con la acción de Atacar: reemplaza uno de tus golpes. Línea de 30×5 pies; eliges fuego, frío o rayo",en:"With the Attack action: replaces one of your attacks. 30×5-foot line; you choose fire, cold or lightning"}},
      {cost:"accion",kind:"use",res:"nube",name:{es:"Paso de nube: 90 pies",en:"Cloud Walk: 90 feet"},note:{es:"Solo si no te has movido este turno: te teletransportas hasta 90 pies y tu velocidad queda en 0",en:"Only if you haven't moved this turn: you teleport up to 90 feet and your speed becomes 0"}},
      {cost:"accion",kind:"dash",res:"presencia",dur:10,name:{es:"Presencia aterradora",en:"Terrifying Presence"},dc:"=8+prof+CAR",save:"SAB",note:{es:"Criaturas que elijas a 30 pies: salvación de SAB o quedan asustadas 1 minuto; repiten la salvación al final de sus turnos. 1 vez por descanso largo",en:"Creatures of your choice within 30 feet: WIS save or frightened for 1 minute; they repeat the save at the end of their turns. Once per long rest"}},
      {cost:"adicional",kind:"attack",w:"main",offhand:true,req:{es:"Recuerda: Scrapper requiere haber usado la acción de Atacar.",en:"Remember: Scrapper requires having taken the Attack action."},name:{es:"Scrapper: Kanabo",en:"Scrapper: Kanabo"},note:{es:"Tras la acción de Atacar: un golpe con el kanabo o un agarre",en:"After the Attack action: one kanabo strike or a grapple"}},
      {cost:"adicional",kind:"attack",w:"fist",offhand:true,req:{es:"Recuerda: Scrapper requiere haber usado la acción de Atacar.",en:"Remember: Scrapper requires having taken the Attack action."},name:{es:"Scrapper: sin arma",en:"Scrapper: unarmed"},note:{es:"Tras la acción de Atacar: un golpe sin arma o un agarre",en:"After the Attack action: one unarmed strike or a grapple"}},
      {cost:"adicional",kind:"frenzy",name:{es:"Emoción del combate",en:"Thrill of the Fight"},note:{es:"Frenesí de 1 minuto: +{prof} de daño con el kanabo y golpes sin arma, resistencia a contundente, perforante y cortante, ventaja en pruebas y salvaciones de FUE. Al entrar recuperas 1 punto de furia",en:"1-minute frenzy: +{prof} damage with the kanabo and unarmed strikes, resistance to bludgeoning, piercing and slashing, advantage on STR checks and saving throws. When you enter it you regain 1 fury point"}},
      {cost:"adicional",kind:"float",res:"nube",turns:2,name:{es:"Paso de nube",en:"Cloud Walk"},bar:{es:"Flotas en el aire",en:"You hover in the air"},note:{es:"Te teletransportas hasta 30 pies a un punto que veas, flotas hasta el final de tu siguiente turno y tienes ventaja en tu siguiente ataque",en:"You teleport up to 30 feet to a point you can see, hover until the end of your next turn and have advantage on your next attack"}},
      {cost:"reaccion",kind:"temproll",name:{es:"Sangre por músculo",en:"Blood for Brawn"},once:"sangre",trigger:"half",temp:"{scrap}+{lvl}",refill:"furia",note:{es:"Al quedar con la mitad de tus PV o menos: ganas PV temporales y recuperas todos los puntos de furia. 1 vez por descanso corto o largo",en:"When you drop to half your hit points or less: you gain temporary hit points and regain all fury points. Once per short or long rest"}},
      {cost:"reaccion",kind:"attack",w:"main",on:"leave",name:{es:"Ataque de oportunidad",en:"Opportunity Attack"},note:{es:"Cuando un enemigo sale de tu alcance",en:"When an enemy leaves your reach"}},
      {cost:"gratis",kind:"toggle",flag:"rampage",name:{es:"Ataque temerario",en:"Rampage"},note:{es:"Este turno tienes ventaja en tus ataques cuerpo a cuerpo; los ataques contra ti tienen ventaja hasta tu siguiente turno",en:"This turn you have advantage on melee weapon attack rolls; attack rolls against you have advantage until your next turn"}},
      /* Haki (los pasivos van en la sección Haki; los activos, en su sección de acción). Números fijos de la hoja, sin Voluntad; ya incluyen el dado extra de Purista del Haki */
      {cost:"gratis",kind:"info",haki:true,purist:true,name:{es:"Purista del Haki · Entrenamiento de calidad",en:"Haki Purist · Train Quality"},note:{es:"Pasivo: tus rasgos de Haki tiran 1 dado más (ya incluido en Aura de vida y Fuerza de voluntad). Lo pierdes si algún día comes una Fruta del Diablo",en:"Passive: your Haki features roll 1 extra die (already included in Aura of Life and Force of Will). You lose it if you ever eat a Devil Fruit"}},
      {cost:"accion",kind:"temproll",haki:true,hakiId:"auraOfLife",res:"aura",temp:"2d6+{4+lvl}",name:{es:"Aura de vida",en:"Aura of Life"},note:{es:"Armadura, poco común: ganas PV temporales (no se acumulan: te quedas con el valor más alto). {prof} usos por descanso largo",en:"Armament, Uncommon: you gain temporary HP (they don't stack: you keep the higher amount). {prof} uses per long rest"}},
      {cost:"accion",kind:"dash",haki:true,hakiId:"forceOfWill",res:"fvol",dc:14,save:"FUE",dmg:"4d10",type:"fuerza",half:true,name:{es:"Fuerza de voluntad",en:"Force of Will"},note:{es:"Armadura, raro: golpeas el suelo y cada criatura a 30 pies hace una salvación de FUE. Si falla, recibe el daño y queda derribada; si la supera, la mitad y no cae. Estructuras y objetos no mágicos reciben el doble. 1 vez por descanso corto o largo",en:"Armament, Rare: you slam the ground and every creature within 30 feet makes a STR saving throw. On a failure it takes the damage and is knocked prone; on a success, half and it isn't knocked prone. Structures and nonmagical objects take double damage. Once per short or long rest"}},
      {cost:"gratis",kind:"info",haki:true,name:{es:"Fortalecerse ×4",en:"Strengthen Self ×4"},note:{es:"Avance estándar: +2 FUE, +4 DES y +2 CON (ya incluidos en tus características)",en:"Standard advancement: +2 STR, +4 DEX and +2 CON (already included in your ability scores)"}},
      /* Trasfondo Ermitaño */
      {cost:"fuera",kind:"info",name:{es:"Descubrimiento",en:"Discovery"},note:{es:"Ermitaño: en tu retiro descubriste algo único y poderoso. Qué es y cómo pesa en la campaña lo decides con el DM",en:"Hermit: during your seclusion you made a unique and powerful discovery. What it is and how it affects the campaign is up to you and the DM"}},
      {cost:"fuera",kind:"info",name:{es:"Especialidad: vida en comunidad religiosa",en:"Specialty: communal living in a religious order"},note:{es:"Ermitaño: viviste en comunidad bajo las reglas de una orden religiosa",en:"Hermit: you lived communally under the rules of a religious order"}},
      /* Hoja del Coloso: habilidades que se desbloquean con la euforia (eu = euforia mínima; blade: hay que empuñarla encendida). No gastan euforia */
      {cost:"accion",kind:"use",res:"caut",blade:true,eu:0,name:{es:"Cauterizar",en:"Cauterize"},note:{es:"Hoja del Coloso · toque: termina el sangrado de una criatura y, si está moribunda, la estabiliza. Le hace 1 de fuego",en:"Colossus Blade · touch: ends a creature's bleeding and, if it's dying, stabilizes it. It takes 1 fire damage"}},
      {cost:"adicional",kind:"dash",res:"dest",blade:true,eu:0,dc:16,save:"CON",name:{es:"Destello",en:"Flare"},note:{es:"Hoja del Coloso: las criaturas que elijas a 10 pies que vean la hoja, salvación de CON o quedan cegadas hasta el final de tu siguiente turno",en:"Colossus Blade: creatures of your choice within 10 feet that can see the blade make a CON save or are blinded until the end of your next turn"}},
      {cost:"reaccion",kind:"reduce",onHit:1,on:"energy",res:"bloq",red:"1d10+5",rangedOnly:true,redirect:true,blade:true,eu:2,name:{es:"Bloqueo de energía",en:"Energy Block"},note:{es:"Hoja del Coloso · al recibir un ataque a distancia, un rayo o un proyectil: reduces el daño en 1d10 + 5. Si llega a 0 y era energía (láser, rayo, fuego), lo devuelves: ataque a distancia +8 contra otra criatura a 60 pies con ese daño",en:"Colossus Blade · when hit by a ranged attack, a ray or a projectile: you reduce the damage by 1d10 + 5. If it drops to 0 and it was energy (laser, ray, fire), you send it back: ranged attack +8 against another creature within 60 feet with that damage"}},
      {cost:"accion",kind:"dash",atkSlot:true,perTurn:"arco",blade:true,eu:4,dc:16,save:"DES",dmg:"2d10",type:"radiante",half:true,name:{es:"Tajo en arco",en:"Arc Slash"},note:{es:"Hoja del Coloso · con la acción de Atacar, reemplaza uno de tus golpes: cada criatura que elijas dentro de tu alcance, delante de ti. 1 vez por turno",en:"Colossus Blade · with the Attack action, replaces one of your attacks: each creature of your choice within your reach, in front of you. Once per turn"}},
      {cost:"accion",kind:"dash",res:"colosal",overheat:"2d10",blade:true,eu:6,dc:16,save:"DES",dmg:"10d10",type:"radiante",half:true,name:{es:"Hoja colosal",en:"Colossal Blade"},note:{es:"Hoja del Coloso · línea de 40 × 10 pies; doble daño a objetos y estructuras. Después se sobrecalienta: recibes 2d10 de fuego y la hoja queda apagada hasta el final de tu siguiente turno. La euforia no baja",en:"Colossus Blade · 40 × 10-foot line; double damage to objects and structures. Then it overheats: you take 2d10 fire damage and the blade is off until the end of your next turn. Euphoria doesn't drop"}}
    ]
  }
};
/* Reglas universales de Dungeons & Devil Fruits */
const SPECIALS_SRC=[
  {id:"contra",name:{es:"Contraataque",en:"Counter Strike"},kind:"attack",w:"main",on:"miss",note:{es:"Cuando un enemigo falla un ataque contra ti",en:"When an enemy misses an attack against you"}},
  {id:"bloqueo",name:{es:"Bloquear golpe",en:"Parry Blow"},kind:"reduce",onHit:1,note:{es:"Te aciertan cuerpo a cuerpo: reduces el daño",en:"A melee attack hits you: you reduce the damage"}},
  {id:"proyectil",name:{es:"Desviar proyectil",en:"Deflect Projectile"},kind:"reduce",onHit:1,note:{es:"Te aciertan a distancia: reduces el daño",en:"A ranged attack hits you: you reduce the damage"}},
  {id:"paso",name:{es:"Paso relámpago",en:"Flash Step"},kind:"flash",onHit:1,note:{es:"Antes del daño: salvación de DES contra su tirada de ataque. Éxito = 0 daño y te mueves 10 pies",en:"Before damage: DEX saving throw against their attack roll. Success = 0 damage and you move 10 feet"}}
];
/* [nombre, costo en prestigio, código guardado en plog.r] */
const RARITY_SRC=[[{es:"Común",en:"Common"},1,5],[{es:"Poco común",en:"Uncommon"},1,1],[{es:"Raro",en:"Rare"},2,2],[{es:"Muy raro",en:"Very Rare"},3,3],[{es:"Legendario",en:"Legendary"},5,4]];
/* Estados: el id (en español) es lo que se guarda; CONDS_EN da el nombre en inglés */
const CONDS=["Agarrado","Apresado","Asustado","Aturdido","Cegado","Derribado","Ensordecido","Envenenado","Hechizado","Incapacitado","Invisible","Paralizado"];
const CONDS_EN={Agarrado:"Grappled",Apresado:"Restrained",Asustado:"Frightened",Aturdido:"Stunned",Cegado:"Blinded",Derribado:"Prone",Ensordecido:"Deafened",Envenenado:"Poisoned",Hechizado:"Charmed",Incapacitado:"Incapacitated",Invisible:"Invisible",Paralizado:"Paralyzed",Concentrado:"Concentrating"};
const condT=x=>tx(x,CONDS_EN[x]||x);
/* Habilidades: [id, nombre, nombre en inglés, característica]. En CHARS, skills = {id: 1 competencia | 2 pericia} */
const SKILLS=[["atletismo","Atletismo","Athletics","FUE"],
  ["acrobacias","Acrobacias","Acrobatics","DES"],["juegoManos","Juego de manos","Sleight of Hand","DES"],["sigilo","Sigilo","Stealth","DES"],
  ["arcano","Conocimiento arcano","Arcana","INT"],["historia","Historia","History","INT"],["investigacion","Investigación","Investigation","INT"],["naturaleza","Naturaleza","Nature","INT"],["religion","Religión","Religion","INT"],
  ["animales","Trato con animales","Animal Handling","SAB"],["perspicacia","Perspicacia","Insight","SAB"],["medicina","Medicina","Medicine","SAB"],["percepcion","Percepción","Perception","SAB"],["supervivencia","Supervivencia","Survival","SAB"],
  ["engano","Engaño","Deception","CAR"],["intimidacion","Intimidación","Intimidation","CAR"],["interpretacion","Interpretación","Performance","CAR"],["persuasion","Persuasión","Persuasion","CAR"]];
const COST_SRC={accion:{es:"Acción",en:"Action"},adicional:{es:"Acción adicional",en:"Bonus Action"},reaccion:{es:"Reacción",en:"Reaction"},gratis:{es:"Sin coste",en:"No Cost"},fuera:{es:"Fuera de combate",en:"Out of Combat"}};
for(const c of Object.values(CHARS))if(c.fruit&&!c.fruit.noCharges)c.resources.push({id:"cargas",name:{es:"Cargas de fruta",en:"Fruit Charges"},max:"=lvl+prof",rest:"long",counter:true}); // noCharges: frutas sin cargas (Zoan de Sungsopp); Voluntad, CD y ataque: levelSrc()
/* ===================== IDIOMA ===================== */
/* Los datos se escriben con {es,en}; localize() arma CHARS, SPELLS, SPECIALS, RARITY y COST en el idioma activo (look.lang).
   CHARS_SRC y SPELLS_SRC guardan los textos de los dos idiomas. Las claves de FX se escriben solo en español y se traducen aquí. */
const CHARS_SRC=structuredClone(CHARS),SPELLS_SRC=structuredClone(SPELLS);
let SPECIALS,RARITY,COST;
const DMG_EN={cortante:"slashing",perforante:"piercing",contundente:"bludgeoning",fuego:"fire",frío:"cold",rayo:"lightning",trueno:"thunder",fuerza:"force",necrótico:"necrotic",radiante:"radiant",ácido:"acid",veneno:"poison",psíquico:"psychic",oscuridad:"darkness",luz:"light"};
/* Tipos de daño del selector (en el orden del libro, más los de la campaña) y nombre completo: "daño cortante" / "daño de fuego" */
const DMG=["contundente","perforante","cortante","fuego","frío","rayo","trueno","ácido","veneno","necrótico","radiante","fuerza","psíquico","oscuridad","luz"];
const AB_EN={FUE:"STR",DES:"DEX",CON:"CON",INT:"INT",SAB:"WIS",CAR:"CHA"};
/* abT: abreviaturas de característica y "o" en textos ("FUE o DES" → "STR or DEX") */
const abT=s=>look.lang==="en"?String(s).replace(/\b(FUE|DES|SAB|CAR)\b/g,m=>AB_EN[m]).replace(/ o /g," or "):s;
const dmgT=s=>look.lang==="en"?String(s).replace(/[a-záéíóúñ]+/gi,w=>DMG_EN[w]||(w==="o"?"or":w)):s;
/* Unidades simples de alcance, duración y tiempo de lanzamiento; lo demás va como {es,en} en los datos */
const UNIT_EN={Toque:"Touch",Personal:"Self",Instantáneo:"Instantaneous",Ilimitado:"Unlimited","Hasta disiparse":"Until dispelled","Hasta activarse":"Until triggered"};
const unitT=s=>look.lang!=="en"||!s?s:String(s).replace(/^(Toque|Personal|Instantáneo|Ilimitado|Hasta disiparse|Hasta activarse)/,m=>UNIT_EN[m])
  .replace(/(\d+(?:\/\d+)?) (pies|minutos?|horas?|días?|rondas?|millas?)\b/g,(m,n,u)=>n+" "+({pies:"feet",minuto:"minute",minutos:"minutes",hora:"hour",horas:"hours",día:"day",días:"days",ronda:"round",rondas:"rounds",milla:"mile",millas:"miles"}[u]||u));
const FX={type:dmgT,ty:dmgT,ty2:dmgT,extraType:dmgT,hitType:dmgT,sv:abT,save:abT,r:unitT,d:unitT,c:unitT};
const isTxt=v=>v&&typeof v==="object"&&!Array.isArray(v)&&typeof v.es==="string"&&typeof v.en==="string";
const tl=v=>isTxt(v)?v[look.lang]||v.es:v;
function lv(v,key){if(Array.isArray(v))return v.map(x=>lv(x));if(isTxt(v))return tplS(tl(v));
  if(v&&typeof v==="object")return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,lv(x,k)]));
  if(typeof v!=="string")return v;if(V&&v[0]==="=")return tplV(v.slice(1));v=tplS(v);return FX[key]?FX[key](v):v}
/* CHARS: cada personaje con su nivel aprobado (PROG, ver NIVELES) */
function localize(){for(const k in CHARS_SRC)CHARS[k]=buildChar(k,PROG[k]);for(const k in SPELLS_SRC)SPELLS[k]=lv(SPELLS_SRC[k]);
  SPECIALS=lv(SPECIALS_SRC);RARITY=lv(RARITY_SRC);COST=lv(COST_SRC)}
/* Nombre en inglés junto al español (solo en español) */
const hint=en=>look.lang==="en"||!en?"":` <small class="en">${en}</small>`;
/* ===================== NIVELES (motor) ===================== */
/* La ficha de CHARS es la base (nivel 7). PROG[k] es el progreso APROBADO por el DM (Firestore progress/{k}, copia en localStorage mc:prog):
   level, hpDice (suma de los dados de PV), asi {FUE:+n…}, feats [{id,ab,save}], picks {cantrips,fury}, ok (rasgos "Revisar" aprobados), hist, event, pending.
   levelSrc arma la ficha de ese nivel con las tablas de progresion.js; los datos usan plantillas: "=expr" (número) y "{expr}" (en textos). */
const ABS=["FUE","DES","CON","INT","SAB","CAR"],modOf=s=>Math.floor((s-10)/2);
const featById=id=>FEATS.find(f=>f.id===id);
const FURY=Object.values(PCLASS).flatMap(c=>c.fury||[]);
let V=null; // variables de las plantillas del personaje que se está armando
const MATHF={floor:Math.floor,ceil:Math.ceil,max:Math.max,min:Math.min};
function tplV(e){if(Object.hasOwn(V,e))return V[e];
  const js=e.replace(/[A-Za-z_]+/g,w=>Object.hasOwn(V,w)&&typeof V[w]==="number"?V[w]:MATHF[w]?"M."+w:"NaN");
  try{const r=Function("M","return("+js+")")(MATHF);if(Number.isFinite(r))return r}catch(err){}
  console.warn("Plantilla sin resolver:",e);return"{"+e+"}"}
const tplS=s=>V?s.replace(/\{([^{}]+)\}/g,(m,e)=>tplV(e)):s;
/* Rasgos de clase y subclase entre el nivel base (sin incluirlo) y L */
function gainedFeats(b,L){const out=[];for(let l=b.level+1;l<=L;l++)for(const src of [PCLASS[b.cls],PSUB[b.sc]])for(const f of (src&&src.feat[l])||[])out.push({...f,lvl:l});return out}
const addFeet=(s,n)=>s.replace(/\d+/,m=>+m+n);
function levelSrc(k,P){
  const b=CHARS_SRC[k],c=structuredClone(b);P=P||{};c.actions.forEach((a,i)=>a.xid="b"+i);
  const L=Math.min(20,Math.max(b.level,P.level||b.level)),cl=PCLASS[b.cls],sc=PSUB[b.sc],prof=pb(L),dp=prof-b.prof,feats=P.feats||[];
  const scores={...b.scores};for(const a of ABS)scores[a]=Math.min(20,scores[a]+((P.asi||{})[a]||0));
  for(const f of feats)if(f.ab)scores[f.ab]=Math.min(20,scores[f.ab]+1);
  const d=Object.fromEntries(ABS.map(a=>[a,modOf(scores[a])-modOf(b.scores[a])])),has=id=>feats.some(f=>f.id===id);
  c.level=L;c.prof=prof;c.scores=scores;c.abil=Object.fromEntries(ABS.map(a=>[a,b.abil[a]+d[a]]));
  const ok=new Set(P.ok||[]),gained=gainedFeats(b,L).filter(f=>f.k!=="review"||ok.has(f.id));
  const saveP=new Set([...feats.filter(f=>f.save).map(f=>f.save),...gained.filter(f=>f.saveProf).map(f=>f.saveProf)]);
  c.saves=Object.fromEntries(ABS.map(a=>{const [v,p]=b.saves[a],np=p||saveP.has(a);return[a,[v+d[a]+(p?dp:np?prof:0),np?1:0]]}));
  c.init=b.init+d.DES+(has("alert")?5:0);
  /* PV: los niveles nuevos suman su dado + CON; si CON sube, también los niveles anteriores (5e). Tough: +2 por nivel */
  c.maxHp=b.maxHp+(P.hpDice||0)+(L-b.level)*modOf(scores.CON)+d.CON*b.level+(has("tough")?2*L:0);
  for(const w of [...Object.values(c.weapons||{}),...Object.values((c.fruit&&c.fruit.weapons)||{})])
    if(w.abil&&!w.fixed){w.hit+=d[w.abil]+(w.noProf?0:dp);if(!w.flat)w.mod+=d[w.abil]}
  const vars={lvl:L,prof,...c.abil};
  for(const [key,arr] of Object.entries(cl.col))if(key!=="slots")vars[key]=arr[L];
  if(c.fruit){const f=c.fruit;f.will=Math.min(20,L)+2*(f.strengthen||0);f.dc=10+Math.ceil(f.will/2);f.atk=2+Math.ceil(f.will/2);Object.assign(vars,{will:f.will,fdc:f.dc,fatk:f.atk})}
  if(c.caster){c.caster.slots=[...cl.col.slots[L]];c.caster.cantrips=cl.col.cantrips[L];
    if(sc&&sc.domain)c.caster.domain=Object.entries(sc.domain).filter(([l])=>+l<=L).flatMap(([,ids])=>ids).filter(id=>SPELLS_SRC[id])}
  if(P.pet==="gone"){delete c.companion;c.resources=c.resources.filter(r=>!r.pet)}
  c.gained=[];c.extras=[];
  for(const f of gained){if(f.res)c.resources.push(f.res);if(f.act)c.actions.push({...f.act,xid:"g:"+f.id});if(f.x)c.extras.push(f.x);
    if(f.k!=="have"&&f.k!=="info")c.gained.push({n:f.n,sum:f.sum,lvl:f.lvl})}
  /* Rasgos de furia: todos quedan en la ficha con fury:id y se muestran solo los que el jugador conoce (S.fury, ver known) */
  if(cl.fury)c.actions.push({cost:"gratis",kind:"info",res:"furia",ex:"stat:fury",xid:"furyPts",name:{es:"Puntos de furia",en:"Fury Points"},note:{es:"Los gastan tus técnicas de furia · CD de furia {8+prof+CON} · con al menos 1: ventaja en salvaciones de CON contra trampas, conjuros, veneno, enfermedad y alientos",en:"Spent by your fury features · Fury save DC {8+prof+CON} · with at least 1: advantage on CON saves against traps, spells, poison, disease and breath attacks"}});
  for(const f of cl.fury||[]){c.actions.push({...f.act,fury:f.id,xid:"fury:"+f.id});if(f.reroll)(c.rerolls||=[]).push({...f.reroll,fury:f.id})}
  for(const f of feats){const x=featById(f.id);c.gained.push({n:x.n,sum:{es:x.es,en:x.en},feat:1});
    if(x.fx&&x.fx.luck)c.resources.push({id:"suerte",name:{es:"Puntos de suerte (Lucky)",en:"Luck Points (Lucky)"},max:x.fx.luck,rest:"long"});
    if(x.fx&&x.fx.speed)c.speed={es:addFeet(c.speed.es,x.fx.speed),en:addFeet(c.speed.en,x.fx.speed)}}
  /* Avances de Haki aprobados por el DM (tienda de prestigio): activos como tarjetas con usos y recarga; pasivos como rasgo (y sus competencias o Percepción pasiva) */
  for(const id of P.haki||[]){const e=HAKI.find(x=>x.id===id);if(!e)continue;const n=(P.hakiN||{})[id]??hakiSug(e,L),sum=JSON.parse(JSON.stringify(e.sum).split("{HW}").join(String(n)));
    if(e.repl)c.actions=c.actions.filter(a=>a.hakiId!==e.repl||a.xid[0]!=="h"); // solo las compradas: las de la hoja siguen (como antes)
    for(const [s,v] of Object.entries(e.sk||{}))c.skills[s]=Math.max(c.skills[s]||0,v);if(e.pp)c.ppB=(c.ppB||0)+e.pp;
    if(e.u)c.resources.push({id:"h_"+id,name:e.n,max:e.u[0],rest:e.u[1]});
    c.actions.push({cost:e.a||"gratis",kind:e.a?"use":"info",haki:true,hakiId:id,xid:"h:"+id,ex:"haki:"+id,name:e.n,note:sum,...(e.u?{res:"h_"+id}:{}),...(e.d!=null?{dur:e.d}:{})});c.gained.push({n:e.n,sum})}
  for(const a of c.actions)a.nes=typeof a.name==="string"?a.name:a.name.es; // nombre en español: clave de las explicaciones
  return[c,vars]}
/* Ficha ya traducida y con las plantillas resueltas */
function buildChar(k,P){const [src,vars]=levelSrc(k,P);V=vars;let c;try{c=lv(src)}finally{V=null}
  /* Cambiar de mano: la acción de Atacar y la de la segunda arma llevan el nombre del arma que usan */
  if(c.weapons&&c.actions&&offDecl(c))for(const a of c.actions)if(a.kind==="attack"&&!a.fixedW&&(a.offhand||a.cost==="accion"&&a.w==="main")&&a.name===c.weapons[a.w].name)
    Object.defineProperty(a,"name",{get:()=>wOf(c,a).name,enumerable:true,configurable:true});
  /* Hoja del Coloso: la acción de Atacar y Scrapper llevan el nombre del arma que empuña */
  if(c.weapons&&c.weapons.coloso)for(const a of c.actions)if(a.kind==="attack"&&a.w==="main"&&!a.fixedW&&(a.cost==="accion"||a.offhand)){const n0=a.name;
    Object.defineProperty(a,"name",{get:()=>C()!==c||S.wield!=="coloso"?n0:a.offhand?`Scrapper: ${wOf(c,a).name}`:wOf(c,a).name,enumerable:true,configurable:true})}
  return c}
/* El progreso viene de la nube (lo escribe el teléfono de otro): solo campos y valores conocidos */
const isInt=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
const cleanAsi=o=>Object.fromEntries(ABS.filter(a=>o&&isInt(o[a],1,20)).map(a=>[a,o[a]]));
const cleanFeat=f=>f&&featById(f.id)?{id:f.id,...(ABS.includes(f.ab)?{ab:f.ab}:{}),...(ABS.includes(f.save)?{save:f.save}:{})}:null;
const cleanIds=(a,ok)=>Array.isArray(a)?a.filter(x=>typeof x==="string"&&ok(x)).slice(0,40):[];
const cleanPicks=p=>({cantrips:cleanIds(p&&p.cantrips,x=>SPELLS_SRC[x]&&SPELLS_SRC[x].l===0),fury:cleanIds(p&&p.fury,x=>FURY.some(f=>f.id===x))});
const cleanFury=a=>cleanIds(a,x=>FURY.some(f=>f.id===x)).slice(0,8);
const cleanStep=x=>x&&typeof x==="object"&&isInt(x.from,1,19)&&isInt(x.to,2,20)?x:null;
function cleanProg(k,v){const b=CHARS_SRC[k];if(!b||!v||typeof v!=="object")return{};
  const ev=cleanStep(v.event),pd=cleanStep(v.pending);
  return{level:isInt(v.level,b.level,20)?v.level:b.level,hpDice:isInt(v.hpDice,0,400)?v.hpDice:0,asi:cleanAsi(v.asi),
    feats:Array.isArray(v.feats)?v.feats.map(cleanFeat).filter(Boolean).slice(0,20):[],picks:cleanPicks(v.picks),ok:cleanIds(v.ok,x=>x.length<40),
    hist:Array.isArray(v.hist)?v.hist.map(cleanStep).filter(Boolean).slice(-20).map(h=>({from:h.from,to:h.to,at:isInt(h.at,0,1e13)?h.at:0,die:isInt(h.die,0,20)?h.die:0,hp:isInt(h.hp,-20,40)?h.hp:0,
      asi:cleanAsi(h.asi),feat:cleanFeat(h.feat),picks:cleanPicks(h.picks),fury:cleanFury(h.fury),ok:cleanIds(h.ok,x=>x.length<40)})):[],
    prestige:isInt(v.prestige,0,9999)?v.prestige:0,
    grants:Array.isArray(v.grants)?v.grants.filter(g=>g&&typeof g.id==="string"&&Number.isSafeInteger(g.m||0)&&Number.isInteger(g.q||0)).slice(0,30).map(g=>({id:g.id.slice(0,20),at:isInt(g.at,0,1e13)?g.at:0,m:Math.max(-1e12,Math.min(1e12,g.m||0)),n:typeof g.n==="string"?g.n.slice(0,60):"",...(typeof g.w==="string"?{w:g.w.slice(0,24)}:{}),...(Array.isArray(g.ab)?{ab:abClean(g.ab)}:{}),...(typeof g.ra==="boolean"?{ra:g.ra}:{}),...(g.it&&itX(g.it).t?{it:{...itX(g.it),note:typeof g.it.note==="string"?g.it.note.slice(0,300):"",eq:g.it.eq===true}}:{}),...(jHid(g.hid)?{hid:g.hid}:{}),...(jHid(g.rev)?{rev:g.rev}:{}),...(jHid(g.hid)&&g.it&&typeof g.it.note==="string"?{it:{note:g.it.note.slice(0,300)}}:{}),q:Math.max(-999,Math.min(999,g.q||0)),note:typeof g.note==="string"?g.note.slice(0,80):""})):[],furyOpen:isInt(v.furyOpen,0,1e13)?v.furyOpen:0,
    pet:v.pet==="gone"?"gone":"",haki:cleanIds(v.haki,x=>HAKI.some(e=>e.id===x)),hakiN:Object.fromEntries(Object.entries(v.hakiN&&typeof v.hakiN==="object"?v.hakiN:{}).filter(([a,b])=>HAKI.some(e=>e.id===a)&&isInt(b,0,40))),king:v.king===true,
    buy:v.buy&&typeof v.buy==="object"&&HAKI.some(e=>e.id===v.buy.id)&&["pend","ok","no"].includes(v.buy.st)?{id:v.buy.id,st:v.buy.st,at:isInt(v.buy.at,0,1e13)?v.buy.at:0,note:typeof v.buy.note==="string"?v.buy.note.slice(0,120):""}:null,
    plog:Array.isArray(v.plog)?v.plog.filter(o=>o&&isInt(o.n,-99,99)).slice(0,60).map(o=>({at:isInt(o.at,0,1e13)?o.at:0,n:o.n,r:isInt(o.r,1,5)?o.r:0,note:typeof o.note==="string"?o.note.slice(0,80):"",...(isInt(o.sess,1,999)?{sess:o.sess}:{})})):[],
    event:ev&&typeof ev.id==="string"?{id:ev.id.slice(0,20),from:ev.from,to:ev.to,rej:!!ev.rej}:null,
    pending:pd&&typeof pd.eventId==="string"?{eventId:pd.eventId.slice(0,20),from:pd.from,to:pd.to,die:isInt(pd.die,1,12)?pd.die:1,mode:pd.mode==="avg"?"avg":"roll",
      asi:cleanAsi(pd.asi),feat:cleanFeat(pd.feat),picks:cleanPicks(pd.picks),fury:cleanFury(pd.fury),at:isInt(pd.at,0,1e13)?pd.at:0}:null}}
let PROG={};
/* Valores que cambian con una forma de fruta Zoan (forms): PV máximos, ataques por acción, características, salvaciones, CA e iniciativa */
const formOf=(c,s=S)=>s&&s.form&&c.forms&&c.forms[s.form];
const mhp=(c,s=S)=>{const f=formOf(c,s);return f&&f.hp||c.maxHp};
const apa=c=>{const f=formOf(c);return f&&f.apa||c.attacksPerAction};
function newTurn(c){return{mv:0,dash:false,a:1,b:1,r:1,sr:2,atk:apa(c),exec:false,attacked:false,storm:false,fore:false,pulse:0,iron:false,rampage:false,
  sneak:false,still:false,stillUsed:false,aim:false,far:false,focus:false,focusUsed:false,stage:false,vortex:false,xu:"",hurt:false,euHit:false,arco:false}}
/* Iniciativa enviada al DM: {cid (id del pedido, combat/live.ini.id), v (total), m (modificador), at} */
function iniClean(v){return v&&typeof v==="object"&&typeof v.cid==="string"&&isInt(v.v,-20,60)?{cid:v.cid.replace(/[^\w-]/g,"").slice(0,24),v:v.v,m:isInt(v.m,-10,20)?v.m:0,at:isInt(v.at,0,1e14)?v.at:0}:null}
/* Reportes al DM: S.reports [{id, at, text, expected, ctx: {char, tab, sheet, ver, lang, dice, combat, log, at}, status}] (máx. 20) y S.rstat {id: "visto" | "resuelto"} (lo escribe el DM con merge) */
const REP_ST=["nuevo","visto","resuelto"];
function repClean(v){return(Array.isArray(v)?v:[]).slice(0,20).filter(r=>r&&typeof r==="object"&&typeof r.id==="string"&&typeof r.text==="string").map(r=>{const x=r.ctx&&typeof r.ctx==="object"?r.ctx:{},s=(v,n)=>String(v==null?"":v).replace(/<[^>]*>?/g,"").slice(0,n);
  return{id:r.id.replace(/[^\w-]/g,"").slice(0,24),at:isInt(r.at,0,1e14)?r.at:0,text:s(r.text,1000),expected:s(r.expected,1000),status:REP_ST.includes(r.status)?r.status:"nuevo",
    ctx:{char:s(x.char,20),tab:s(x.tab,20),sheet:s(x.sheet,80),ver:s(x.ver,24),lang:x.lang==="en"?"en":"es",dice:x.dice==="dig"?"dig":"fis",combat:x.combat===true,log:(Array.isArray(x.log)?x.log:[]).slice(0,10).map(l=>s(l,200)),at:isInt(x.at,0,1e14)?x.at:0}}})}
const rstClean=v=>v&&typeof v==="object"?Object.fromEntries(Object.entries(v).slice(0,40).filter(([k,x])=>/^[\w-]{1,24}$/.test(k)&&REP_ST.includes(x))):{};
/* Historial de los puntos de sueño: S.dlog [{at, n (−1 al gastar, +N al recuperar), t (en qué), sess? (sesión)}], el más nuevo primero, hasta 60 */
const dlogClean=v=>(Array.isArray(v)?v:[]).filter(o=>o&&isInt(o.n,-99,99)&&o.n).slice(0,60).map(o=>({at:isInt(o.at,0,1e13)?o.at:0,n:o.n,t:String(o.t||"").replace(/<[^>]*>?/g,"").slice(0,120),...(isInt(o.sess,1,999)?{sess:o.sess}:{})}));
function fresh(c){return{dlog:[],iu:{},initRoll:null,hd:0,restAck:"",reports:[],rstat:{},lvl:CHARS_SRC[cur]?Math.min(c.level,CHARS_SRC[cur].level):c.level,hp:c.maxHp,res:Object.fromEntries(c.resources.map(r=>[r.id,r.max])),
  sr:Object.fromEntries(SPECIALS.map(s=>[s.id,c.prof])),dream:c.level,
  conds:[],hard:0,turn:newTurn(c),ds:{ok:0,ko:0},dead:false,log:[],hurt:false,
  slots:c.caster?[...c.caster.slots]:[],spells:{c:[],p:[]},conc:{id:"",lvl:0},sea:false,mw:"",aided:[],temp:0,comp:c.companion?{hp:c.companion.hp,temp:0,heads:c.companion.heads||0,tf:false,turnDmg:0}:{},frenzy:false,muscle:"",trans:false,exh:0,form:"",formOpts:[],humanHp:c.maxHp,stageAC:false,
  inv:invSeed(keyOf(c)),ilog:[],gotG:[],used:Object.fromEntries(c.actions.filter(a=>a.once).map(a=>[a.once,false])),
  fore:c.foretell?[{v:phys()?0:d(20),u:false},{v:phys()?0:d(20),u:false}]:[],
  fury:[...(c.furyKnown||[])],furyDone:0,hid:[],fx:[],turnEnded:false,float:0,advNext:false,clog:[],ccid:"",seaT:0,hitAck:null,eu:0,wield:"kanabo",lit:true,bladeOff:0,colInv:true}} // en modo físico el jugador anota los presagios
/* Acepta solo campos y tipos conocidos: el estado de la nube lo escribe el teléfono de otro jugador y se pinta como HTML */
function merge(c,s){
  const f=fresh(c);if(!s||typeof s!=="object")return f;
  const pick=(def,v)=>typeof v===typeof def?v:def;
  const obj=(def,v)=>Object.fromEntries(Object.entries(def).map(([k,x])=>[k,pick(x,v&&v[k])]));
  const strs=v=>Array.isArray(v)?v.map(x=>String(x).replace(/<(?!\/?b>)[^>]*>?/g,"")):[];
  const k=c.caster,ids=(v,cant,max)=>Array.isArray(v)?[...new Set(v)].filter(id=>k&&k.list.includes(id)&&(SPELLS[id].l===0)===cant).slice(0,max):[];
  const sp=s.spells||{},cc=s.conc||{},fo=Array.isArray(s.fore)&&s.fore.length===f.fore.length?s.fore:f.fore;
  return{dlog:dlogClean(s.dlog),lvl:pick(f.lvl,s.lvl),hp:pick(f.hp,s.hp),res:obj(f.res,s.res),sr:obj(f.sr,s.sr),dream:pick(f.dream,s.dream),
    conds:Array.isArray(s.conds)?s.conds.filter(x=>CONDS.includes(x)):[],hard:pick(f.hard,s.hard),
    turn:obj(f.turn,s.turn),ds:obj(f.ds,s.ds),dead:pick(f.dead,s.dead),log:strs(s.log),hurt:pick(false,s.hurt),
    slots:f.slots.map((x,i)=>pick(x,s.slots&&s.slots[i])),spells:{c:ids(sp.c,true,k?k.cantrips:0),p:ids(sp.p,false,k?k.prepared:0)},
    conc:typeof cc.id==="string"&&(typeof SPELLS!=="undefined"&&Object.hasOwn(SPELLS,cc.id)||c.fruit&&c.fruit.tech.some(t=>"f:"+t.id===cc.id))?{id:cc.id,lvl:pick(0,cc.lvl)}:{id:"",lvl:0},
    form:c.forms&&Object.hasOwn(c.forms,s.form)?s.form:"",formOpts:Array.isArray(s.formOpts)?s.formOpts.filter(o=>typeof o==="string").slice(0,4):[],
    humanHp:pick(f.humanHp,s.humanHp),stageAC:pick(false,s.stageAC),swapHands:pick(false,s.swapHands),inv:colInv(c,s,invClean(c,s,f.inv)),
    ilog:Array.isArray(s.ilog)?s.ilog.slice(0,60).filter(x=>x&&typeof x==="object").map(x=>({at:pick(0,x.at),by:String(x.by||"").slice(0,30),t:String(x.t||"").slice(0,160),note:String(x.note||"").slice(0,80)})):[],
    gotG:Array.isArray(s.gotG)?s.gotG.filter(x=>typeof x==="string").slice(0,40):[],
    notes:ntClean(s.notes),ntAt:isInt(s.ntAt,0,1e14)?s.ntAt:0,iu:s.iu&&typeof s.iu==="object"?Object.fromEntries(Object.entries(s.iu).filter(([k,v])=>/^[\w-]{1,24}:[\w-]{1,16}$/.test(k)&&isInt(v,0,20)).slice(0,40)):{},reports:repClean(s.reports),rstat:rstClean(s.rstat),hd:isInt(s.hd,0,30)?s.hd:0,restAck:typeof s.restAck==="string"?s.restAck.replace(/[^\w-]/g,"").slice(0,24):"",
    comp:Object.assign(obj(f.comp,s.comp),c.companion?{initRoll:iniClean(s.comp&&s.comp.initRoll)}:{}),initRoll:iniClean(s.initRoll),
    sea:pick(false,s.sea),frenzy:pick(false,s.frenzy),muscle:["def","atk"].includes(s.muscle)?s.muscle:"",trans:pick(false,s.trans),exh:Math.min(6,Math.max(0,pick(0,s.exh))),temp:Math.max(0,pick(0,s.temp)),used:obj(f.used,s.used),aided:Array.isArray(s.aided)?s.aided.slice(0,30).map(x=>String(x).slice(0,40)):[],mw:c.fruit&&Object.hasOwn(c.fruit.weapons,s.mw)?s.mw:"",
    fore:fo.map(x=>({v:Math.min(20,Math.max(0,Math.round(pick(10,x&&x.v)))),u:pick(false,x&&x.u)})),
    fury:Array.isArray(s.fury)?[...new Set(s.fury)].filter(id=>FURY.some(x=>x.id===id)):f.fury,furyDone:pick(0,s.furyDone),fx:fxClean(s),turnEnded:pick(false,s.turnEnded),hid:Array.isArray(s.hid)?s.hid.filter(x=>typeof x==="string").map(x=>x.slice(0,40)).slice(0,80):[],float:Math.min(3,Math.max(0,pick(0,s.float))),advNext:pick(false,s.advNext),
    clog:clogClean(s.clog),ccid:typeof s.ccid==="string"?s.ccid.slice(0,24):"",seaT:Math.min(2,Math.max(0,pick(0,s.seaT))),hitAck:ackClean(s.hitAck),
    eu:isInt(s.eu,0,6)?s.eu:0,wield:s.wield==="coloso"&&c.weapons&&c.weapons.coloso?"coloso":"kanabo",lit:pick(true,s.lit),bladeOff:isInt(s.bladeOff,0,2)?s.bladeOff:0,colInv:true};
}
/* ===================== DADOS ===================== */
const d=n=>1+Math.floor(Math.random()*n);
const sgn=n=>(n>=0?"+":"−")+Math.abs(n);
/* ===================== DADOS FÍSICOS ===================== */
/* Modo físico (predeterminado): la app no tira; muestra la receta y, si el jugador lo anota, usa su resultado */
const phys=()=>look.dice!=="dig";
const sgnS=n=>(n>=0?"+ ":"− ")+Math.abs(n);
const SVT_=k=>tx("Salvación de "+k,abT(k)+" saving throw"),DP_=()=>tx("Punto de sueño","Dream point"),INIT_=()=>tx("Iniciativa","Initiative"),
  MWOFF_=c=>`${(c.fruit.free.find(a=>a.kind==="mweapon")||{}).name}: ${tx("desactivada","dismissed")}`,
  CSV_=()=>tx("Salvación de concentración","Concentration saving throw"),VSDC_=dc=>tx("CON contra CD "+dc,"CON vs DC "+dc),
  ENDC_=()=>`<div class="trayact"><button class="btn" data-do="endconc">${tx("Terminar la concentración","End concentration")}</button></div>`,
  SELFHEAL_=()=>tx("Si te curas a ti mismo, anótalo con Curar.","If you heal yourself, enter it with Heal.");
/* Cambiar de mano (S.swapHands): w:"main" usa el arma de la segunda mano y viceversa. Solo si la segunda arma es otra (Udon).
   fixedW: habilidad del objeto, no de la mano (Desvío, Viento de Acero) */
function offKey(c){const o=offDecl(c);return o&&(!o.needW||c===C()&&hasW(o.needW))?o.w:null}
function offDecl(c){const o=c.actions.filter(a=>a.offhand);return o.length===1&&o[0].w!=="main"&&c.weapons[o[0].w]?o[0]:null} // declaradas: buildChar las usa al cargar
function hasW(k){return!!S&&!!S.inv&&S.inv.items.some(x=>x.w===k&&x.q>0)}
/* Ryuga: las armas a dos manos son excluyentes. Lo que empuña (S.wield) es lo que usa w:"main" (Atacar, Ataque extra, Scrapper, oportunidad, Contraataque); con la hoja apagada, golpe sin arma */
function wKey(c,a,sw=c===C()&&!!S&&!!S.swapHands){const o=offKey(c),k=!sw||!o||a.fixedW?a.w:a.w==="main"?o:a.w===o?"main":a.w;
  return k==="main"&&!a.fixedW&&c.weapons&&c.weapons.coloso&&c===C()&&S&&S.wield==="coloso"?(bladeOn()?"coloso":"fist"):k}
function wOf(c,a){const k=wKey(c,a),w=c.weapons[k];return k==="coloso"?euWeapon(w):w}
/* ===== Crónica del combate: S.clog (máx. 200, solo con combate activo en combat/live, marcado con su cid) =====
   Lo lee dm.html desde state/{personaje} para narrar el combate. Eventos: use (carta usada: m nombre, tot, dmg, ty, crit, ph dados físicos),
   dmg (daño recibido: n, ty, src, sv), heal, down, up, ds (salvación de muerte), dream (No abandonaré mis sueños), dp (punto de sueño), sea (kairoseki on/off). pet: de la mascota */
const CLOG_K=["use","dmg","heal","down","up","ds","dream","dp","sea","atk","help","mv"]; // mv: pies que te moviste (n) // atk: ataque del DM contra la CA (res hit | miss | deflected | halved, tot, ac)
function clogClean(v){return Array.isArray(v)?v.slice(-200).filter(x=>x&&typeof x==="object"&&CLOG_K.includes(x.k)).map(x=>{const o={t:+x.t||0,r:+x.r||0,tid:+x.tid||0,k:x.k,a:String(x.a||"").slice(0,40)};
  for(const f of["m","ty","src","sv","res"])if(typeof x[f]==="string")o[f]=x[f].slice(0,60);for(const f of["n","tot","dmg","ac"])if(Number.isFinite(x[f]))o[f]=x[f];
  for(const f of["crit","ph","pet","on"])if(typeof x[f]==="boolean")o[f]=x[f];return o}):[]}
/* Acciones de combate de un coste (secciones Acción, Acción adicional y Reacción) */
/* Rasgos de furia: se conocen tantos como el bono de competencia (furyN) y el jugador elige cuáles (S.fury) */
const furyN=c=>PCLASS[c.cls]&&PCLASS[c.cls].fury?c.prof:0,known=a=>!a.fury||S.fury.includes(a.fury);
/* ===================== MASCOTA ===================== */
/* companion: name, kind, hp, ac, dc, atk, heads (cabezas) y headDmg (daño en un turno que puede matar una cabeza), tfName (transformación), attacks.
   Ataque con multi:"heads": un ataque por cabeza viva. Estado en S.comp: hp, temp, heads, tf, turnDmg. La mascota actúa en su propio turno: no gasta acciones del personaje */
/* ===================== INVENTARIO ===================== */
/* Vive en el estado del personaje (S.inv: dinero y objetos; S.ilog: historial), así lo cambian solo su jugador y el DM (reglas de state).
   El DM da o quita con entregas (progress.grants) que el teléfono del jugador aplica una sola vez (S.gotG), como el prestigio.
   Objetos: w = arma enlazada a su ataque; k = consumible que se gasta solo en combate (balas, virotes, flechas, kits, "pg:" Pop Greens); eq = equipado */
function keyOf(c){return Object.keys(CHARS).find(k=>CHARS[k]===c)||cur} // declarada (no const): merge la usa al cargar
const fmtB=n=>String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,".");
const nmOf=x=>tl(x.n)||"";
function invSeed(k){const b=CHARS_SRC[k]||{},v=b.inv||{money:0,items:[]};
  return{money:v.money,items:[...v.items.map((x,i)=>({id:"s"+i,...(x.k?{k:x.k}:{}),...(x.w?{w:x.w}:{}),n:x.n||b.weapons[x.w].name,q:x.q??1,note:x.note||"",eq:!!x.eq})),
    ...(b.items||[]).map(x=>({id:"pg"+x.id,k:"pg:"+x.id,n:x.n,q:x.start,note:"",eq:false}))]}}
/* Del estado de la nube (lo escribe otro teléfono): solo campos y valores conocidos. Sin inventario (versión anterior): los contadores sueltos pasan a él */
/* Hoja del Coloso: se agrega una sola vez al inventario de un estado anterior (colInv), equipada, sin tocar el dinero ni lo demás */
function colInv(c,s,inv){if(!c.weapons||!c.weapons.coloso||s.colInv===true||inv.items.some(x=>x.w==="coloso"))return inv;
  return{...inv,items:[...inv.items,{id:"coloso",w:"coloso",n:CHARS_SRC.ryuga.weapons.coloso.name,q:1,note:"",eq:true}]}}
function jHid(v){return typeof v==="string"&&/^[\w-]{4,24}$/.test(v)} // objeto sin identificar (hid): solo nombre genérico y nota; lo real lo guarda el DM
function invClean(c,s,def){const v=s.inv;
  if(!v||typeof v!=="object"||!Array.isArray(v.items)){const d=structuredClone(def);
    for(const x of d.items)if(x.k){const r=x.k.startsWith("pg:")?s.items&&s.items[x.k.slice(3)]:s.res&&s.res[x.k];if(Number.isInteger(r))x.q=Math.max(0,r)}return d}
  const txt=(x,n)=>typeof x==="string"?x.slice(0,n):isTxt(x)?{es:x.es.slice(0,n),en:x.en.slice(0,n)}:"";
  return{money:Number.isSafeInteger(v.money)&&v.money>=0?v.money:0,items:v.items.filter(x=>x&&typeof x==="object").slice(0,100).map((x,i)=>({id:typeof x.id==="string"?x.id.slice(0,24):"x"+i,
    ...(typeof x.k==="string"?{k:x.k.slice(0,24)}:{}),...(c.weapons&&typeof x.w==="string"&&Object.hasOwn(c.weapons,x.w)?{w:x.w}:{}),
    n:txt(x.n,60)||"?",q:Number.isInteger(x.q)?Math.min(9999,Math.max(0,x.q)):0,note:txt(x.note,300),eq:x.eq===true,...(jHid(x.hid)?{hid:x.hid}:{...itX(x),...(Array.isArray(x.ab)&&x.ab.length?{ab:abClean(x.ab)}:{}),...(x.ra===true?{ra:true}:{}),...(x.atn===true&&(x.ra===true||Array.isArray(x.ab)&&x.ab.some(a=>a&&a.needsAttune===true))?{atn:true}:{})})}))}}
const ilogRow=x=>`<p class="note">${x.at?new Date(x.at).toLocaleDateString(look.lang)+" · ":""}<b>${esc(x.by)}</b>: ${esc(x.t)}${x.note?` · <i>${esc(x.note)}</i>`:""}</p>`;
const txtIn=(id,label,v,n)=>`<label class="tip" for="${id}">${label}</label><input class="hpin" id="${id}" type="text" maxlength="${n}" value="${v}" style="width:100%;text-align:left;font-size:calc(15px*var(--fs,1))">`;
/* Entregas del DM: se aplican una sola vez en el teléfono del jugador, con aviso en segunda persona */
const grantTxt=g=>[g.m?`${g.m>0?"+":"−"}฿${fmtB(g.m)}`:"",g.n?`${g.q>0?"+":"−"}${esc(g.n)} x${Math.abs(g.q)}`:""].filter(Boolean).join(" · ");
const HKC=()=>({arm:tx("Armadura","Armament"),obs:tx("Observación","Observation"),king:tx("Rey","King")});
const hakiLine=k=>Object.entries(HKC()).map(([col,n])=>`${n} ${hakiCount(k,col)}`).join(" · ");
const concOf=(c,id)=>id.startsWith("f:")?c.fruit.tech.find(t=>"f:"+t.id===id):SPELLS[id];
/* ===================== EFECTOS CON DURACIÓN ===================== */
/* S.fx: efectos activos del personaje. t: "r" (left rondas; bajan al inicio de tu turno; 1 minuto = 10), "start" (hasta el inicio de tu
   siguiente turno), "end" (ends finales de turno; 2 si empieza en tu turno), "conc" (mientras te concentres), "long" (min minutos: se ven
   como texto y terminan a mano, con un descanso o con "Avanzar tiempo" del DM) o "until" (mientras dure otro estado).
   Los rasgos que ya guardan su estado (Endurecimiento, frenesí, Sulong, Paso de nube, formas, posturas, concentración) crean su efecto
   solos (fxSweep); las acciones con dur lo crean al usarlas (fxAdd). Al vencer, FXOFF apaga el estado y el jugador ve un aviso */
const fxId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function fxClean(s){return Array.isArray(s.fx)?s.fx.filter(x=>x&&typeof x==="object"&&["r","start","end","conc","long","until"].includes(x.t)).slice(0,24).map(x=>({id:String(x.id||fxId()).slice(0,16),t:x.t,
  ...(typeof x.k==="string"?{k:x.k.slice(0,20)}:{}),...(typeof x.src==="string"?{src:x.src.slice(0,40)}:{}),...(typeof x.cid==="string"?{cid:x.cid.slice(0,40)}:{}),...(typeof x.n==="string"?{n:x.n.replace(/[<>]/g,"").slice(0,60)}:{}),
  ...(Number.isInteger(x.left)?{left:x.left}:{}),...(Number.isInteger(x.ends)?{ends:x.ends}:{}),...(Number.isInteger(x.min)?{min:x.min}:{})})):[]}
/* ===================== TIENDA DE PRESTIGIO (HAKI) ===================== */
/* El jugador elige un avance y deja una solicitud (progress.buy, lo único de progress que puede escribir además de su propuesta de nivel);
   el DM la aprueba o la rechaza en Mesa. Solo al aprobar se descuentan los puntos y se agrega el avance (progress.haki y hakiN). */
const HKR=[5,1,2,3,4]; // rareza del catálogo (0 Común … 4 Legendario) → código de RARITY
const rarOf=r=>RARITY.find(x=>x[2]===HKR[r]);
const hakiE=id=>HAKI.find(x=>x.id===id);
const hakiName=id=>{const e=hakiE(id);return e?tl(e.n):id};
function hakiSug(e,L){return{q:Math.ceil(L/4),h:Math.ceil(L/2),w:L}[e.wf]} // declarada: levelSrc la usa al cargar
const hakiSum=(e,n)=>tl(e.sum).split("{HW}").join(n==null?tx("? (revisar)","? (review)"):String(n));
const hakiOwned=k=>[...((CHARS_SRC[k]||{}).haki||[]),...((PROG[k]||{}).haki||[])];
/* Tier de Haki (regla de la casa, 28-10-2026): Tier 2 pide 1 rasgo del mismo color y Tier 3, 2 (los aficionados no cuentan; los de clase o subclase sí) */
const hakiNeed=t=>t===2?1:t===3?2:0,hakiTop=have=>have>=2?3:have>=1?2:1;
const hakiCol=c=>tl(HAKI_COLORS[c]).replace(/^Color (de |del |of the |of )/,"");
function hakiCount(k,col){return hakiOwned(k).filter(id=>{const e=hakiE(id);return e&&e.c===col&&e.r>0}).length+((CHARS_SRC[k]||{}).hakiCls||[]).filter(x=>x.c===col).length}
/* Motivo por el que no se puede pedir (vacío = se puede) */
function hakiWhy(k,e){const P=PROG[k]||{},o=hakiOwned(k),cost=rarOf(e.r)[1],p=prestOf(k);
  if(o.includes(e.id)||HAKI.some(x=>x.repl===e.id&&o.includes(x.id)))return tx("Ya lo tienes","You already have it");
  if(P.buy&&P.buy.st==="pend")return tx("Ya tienes una solicitud pendiente","You already have a pending request");
  if(e.r===0&&CHARS[k].level>4)return tx("Solo para niveles 1 a 4 (aficionado)","Levels 1 to 4 only (amateur)");
  if(e.c==="king"&&!((CHARS_SRC[k]||{}).king||P.king))return tx("Necesitas Cualidades de un rey (lo decide el DM)","You need Qualities of a King (the DM decides)");
  const need=hakiNeed(e.t),have=hakiCount(k,e.c);
  if(have<need)return tx(`Necesitas ${need} rasgo${need>1?"s":""} de ${hakiCol(e.c)} para el Tier ${e.t} (tienes ${have})`,`You need ${need} ${hakiCol(e.c)} feature${need>1?"s":""} for Tier ${e.t} (you have ${have})`);
  if(e.req){const miss=e.req.filter(r=>!o.includes(r));if(e.reqAny?miss.length===e.req.length:miss.length)return tx("Necesitas ","You need ")+miss.map(hakiName).join(e.reqAny?tx(" o "," or "):", ")}
  if(cost>p)return tx(`Te falta${cost-p>1?"n":""} ${cost-p} punto${cost-p>1?"s":""}`,`You need ${cost-p} more point${cost-p>1?"s":""}`);
  return""}
const ABC=["accion","adicional","reaccion","gratis"],ABR=["short","long","day","none"];
function abClean(v){return Array.isArray(v)?v.filter(a=>a&&typeof a==="object"&&typeof a.name==="string"&&a.name.trim()).slice(0,8).map((a,i)=>({id:typeof a.id==="string"&&/^[\w-]{1,16}$/.test(a.id)?a.id:"a"+i,name:a.name.trim().slice(0,40),
  cost:ABC.includes(a.cost)?a.cost:"accion",uses:isInt(a.uses,0,20)?a.uses:0,rest:ABR.includes(a.rest)?a.rest:"long",...(isInt(a.dc,1,30)?{dc:a.dc}:{}),...(isInt(a.hit,-5,20)?{hit:a.hit}:{}),
  ...(typeof a.dmg==="string"&&/^\d{0,2}d\d{1,3}([+-]\d{1,2})?$|^\d{1,3}$/.test(a.dmg.replace(/\s/g,""))?{dmg:a.dmg.replace(/\s/g,"")}:{}),...(DMG.includes(a.type)?{type:a.type}:{}),
  note:typeof a.note==="string"?a.note.slice(0,160):"",...(a.needsAttune===true?{needsAttune:true}:{})})):[]}
const restT=r=>({short:tx("desc. corto","short rest"),long:tx("desc. largo","long rest"),day:tx("cada día","each day"),none:tx("a mano","manual")})[r];
/* ===================== OBJETOS POR TIPO (maquetas AgregarTipo y AgregarArma) =====================
   Cada objeto nuevo lleva t y los campos de su tipo (ver INTEGRACION.md, state.inv.items). itX los limpia: solo valores conocidos.
   Un arma con eq:true se agrega a la ficha como un ataque más (itSync, en cada render), así usa la misma hoja, opciones, críticos e historial que las demás.
   Los objetos sin t siguen con el formulario de siempre */
const ITT=[["weapon",{es:"Arma",en:"Weapon"},{es:"Daño, tipo de daño, propiedades, alcance",en:"Damage, damage type, properties, range"},'<path d="M4 20L16 8M14 4l6 6M6 14l4 4"/>',{es:"Nueva arma",en:"New weapon"}],
  ["armor",{es:"Armadura o escudo",en:"Armor or shield"},{es:"CA, tipo, Fuerza mínima, sigilo",en:"AC, type, minimum Strength, stealth"},'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',{es:"Nueva armadura",en:"New armor"}],
  ["magic",{es:"Artefacto u objeto mágico",en:"Artifact or magic item"},{es:"Rareza, sintonización, cargas, efectos",en:"Rarity, attunement, charges, effects"},'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',{es:"Nuevo objeto mágico",en:"New magic item"}],
  ["consumable",{es:"Consumible",en:"Consumable"},{es:"Pociones, munición, pergaminos · cantidad",en:"Potions, ammunition, scrolls · quantity"},'<path d="M9 3h6M10 3v5L5 18a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3L14 8V3"/>',{es:"Nuevo consumible",en:"New consumable"}],
  ["gear",{es:"Equipo o herramienta",en:"Gear or tool"},{es:"Cuerdas, log pose, kits · competencia",en:"Ropes, log pose, kits · proficiency"},'<path d="M4 8h16v12H4zM9 8V5h6v3"/>',{es:"Nuevo equipo",en:"New gear"}],
  ["treasure",{es:"Tesoro u otro",en:"Treasure or other"},{es:"Solo nombre, descripción y valor",en:"Just name, description and value"},'<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9 11h6"/>',{es:"Nuevo tesoro",en:"New treasure"}]];
const WDICE=["1","1d4","1d6","1d8","1d10","1d12","2d4","2d6"];
const WPR=[["lig",{es:"Ligera",en:"Light"}],["sut",{es:"Sutil",en:"Finesse"}],["arr",{es:"Arrojadiza",en:"Thrown"}],["ver",{es:"Versátil",en:"Versatile"}],["dos",{es:"A dos manos",en:"Two-Handed"}],["pes",{es:"Pesada",en:"Heavy"}],["alc",{es:"Alcance",en:"Reach"}],["mun",{es:"Munición",en:"Ammunition"}],["rec",{es:"Recarga",en:"Loading"}]];
const RARS=[["comun",{es:"Común",en:"Common"}],["poco",{es:"Poco común",en:"Uncommon"}],["raro",{es:"Raro",en:"Rare"}],["muy",{es:"Muy raro",en:"Very Rare"}],["legendario",{es:"Legendario",en:"Legendary"}]];
const ARK=[["lig",{es:"Ligera",en:"Light"}],["med",{es:"Media",en:"Medium"}],["pes",{es:"Pesada",en:"Heavy"}],["esc",{es:"Escudo",en:"Shield"}]];
const inL=(L,v)=>L.some(x=>x[0]===v),lbl=(L,v)=>tl((L.find(x=>x[0]===v)||[,""])[1]);
const DICER=/^\d{0,2}d\d{1,3}([+-]\d{1,2})?$|^\d{1,3}$/;
function itX(x){const o={},ob=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:null,st=(v,n)=>typeof v==="string"?v.trim().slice(0,n):"",w=ob(x.wp),a=ob(x.ar),h=ob(x.ch),u=ob(x.use);
  if(!inL(ITT,x.t))return o;o.t=x.t;
  if(x.t==="weapon"){const v=w||{},props=WPR.map(p=>p[0]).filter(p=>Array.isArray(v.props)&&v.props.includes(p)),far=v.rng==="r"||props.includes("arr")||props.includes("mun");
    o.wp={cat:v.cat==="m"?"m":"s",rng:v.rng==="r"?"r":"m",dice:WDICE.includes(v.dice)?v.dice:"1d6",mag:isInt(v.mag,0,3)?v.mag:0,dt:DMG.includes(v.dt)?v.dt:"cortante",props,...(props.includes("ver")?{vers:WDICE.includes(v.vers)?v.vers:"1d10"}:{}),...(far&&isInt(v.rn,5,5000)?{rn:v.rn,rl:isInt(v.rl,v.rn,9999)?v.rl:v.rn}:{})}}
  if(x.t==="armor"){const v=a||{},kind=inL(ARK,v.kind)?v.kind:"lig";o.ar={kind,ac:isInt(v.ac,0,30)?v.ac:kind==="esc"?2:11,dex:["full","max2","no"].includes(v.dex)?v.dex:"full",...(isInt(v.str,1,30)?{str:v.str}:{}),stealth:v.stealth===true,mag:isInt(v.mag,0,3)?v.mag:0}}
  if(x.t==="magic"){if(inL(RARS,x.rar))o.rar=x.rar;if(h&&isInt(h.max,1,99))o.ch={max:h.max,rest:ABR.includes(h.rest)?h.rest:"long"}}
  if(x.t==="consumable"&&u){const d=st(u.dice,12).replace(/\s/g,"").toLowerCase();o.use={cost:ABC.includes(u.cost)?u.cost:"accion",txt:st(u.txt,300),...(DICER.test(d)?{dice:d}:{}),...(u.heal===true?{heal:true}:{})}}
  if(x.t==="gear"&&ob(x.prof)&&x.prof.on===true)o.prof={on:true,roll:st(x.prof.roll,60)};
  if(typeof x.wt==="number"&&x.wt>0&&x.wt<=9999)o.wt=Math.round(x.wt*100)/100;if(isInt(x.val,1,1e12))o.val=x.val;
  return o}
/* Arma de la mochila: FUE cuerpo a cuerpo, DES a distancia y la mejor de las dos si es Sutil, + competencia + bonificación mágica (sin sintonizar no suma la magia) */
function wpW(c,x){const p=x.wp,s=p.props.includes("sut"),ab=s?(c.abil.DES>c.abil.FUE?"DES":"FUE"):p.rng==="r"?"DES":"FUE",mag=x.ra&&!x.atn?0:p.mag,m=c.abil[ab];
  return{name:nmOf(x),dice:p.dice,type:dmgT(p.dt),hit:c.prof+m+mag,mod:m+mag,abil:ab,melee:p.rng!=="r",ranged:p.rng==="r",finesse:s,sneak:!!c.sneak&&(s||p.rng==="r")}}
const wpRng=p=>[p.rng==="r"?"":p.props.includes("alc")?tx("10 pies","10 feet"):tx("cuerpo a cuerpo","melee"),p.rn?`${p.rn}/${p.rl} ${tx("pies","feet")}`:p.rng==="r"?tx("a distancia","ranged"):""].filter(Boolean).join(" o ".replace(" o ",tx(" o "," or ")));
const wpProps=p=>p.props.map(k=>lbl(WPR,k)+(k==="ver"?" "+p.vers:"")).join(" · ");
function acWith(c,a){if(a.kind==="esc")return c.ac+a.ac+a.mag;const d=c.abil.DES;return a.ac+a.mag+(a.dex==="no"?0:a.dex==="max2"?Math.min(2,d):d)}
const arNote=a=>[lbl(ARK,a.kind),a.str?tx(`Fuerza mínima ${a.str}`,`Minimum Strength ${a.str}`):"",a.stealth?tx("desventaja en Sigilo","disadvantage on Stealth"):""].filter(Boolean).join(" · ");
/* Una línea con lo propio del tipo, para la Mochila y la vista previa */
function itLine(c,x){return x.wp?`${x.wp.props.includes("dos")?tx("2 manos","2 hands"):tx("1 mano","1 hand")} · ${esc(wpRng(x.wp))} · ${x.wp.dice}${sgnS(wpW(c,x).mod).replace(/\s/g,"")} ${dmgT(x.wp.dt)}`
  :x.ar?`${arNote(x.ar)} · ${tx("CA con esta armadura","AC with this armor")}: ${acWith(c,x.ar)}`:x.use?[COST[x.use.cost],x.use.dice?x.use.dice+(x.use.heal?" "+tx("PV","HP"):""):"",esc(x.use.txt)].filter(Boolean).join(" · ")
  :[x.rar?lbl(RARS,x.rar):"",x.prof?tx("Da competencia","Grants proficiency")+(x.prof.roll?": "+esc(x.prof.roll):""):""].filter(Boolean).join(" · ")}
const itVal=x=>[x.wt?`${x.wt} lb`:"",x.val?`฿${fmtB(x.val)}`:""].filter(Boolean).join(" · ");
const chLeft=x=>Math.max(0,x.ch.max-((S.iu||{})[x.id+":ch"]||0));
/* ---- Formularios: T.itf es el modelo; escribir lo actualiza (y la vista previa), tocar un botón además redibuja ---- */
function itPick(){show({title:tx("¿Qué vas a agregar?","What are you adding?"),key:"itpick",sheet:true,html:`<p class="asub">${tx("Según el tipo, te preparo la ficha para rellenar.","Depending on the type, I'll set up the form for you to fill in.")}</p>
  ${ITT.map(([k,n,h,ic])=>`<button class="srow bev ity" data-ittype="${k}"><span class="tic bev"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg></span><span><b>${tl(n)}</b><small>${tl(h)}</small></span><i aria-hidden="true">›</i></button>`).join("")}`})}
function itNew(t){const F={t,n:"",q:1,note:"",eq:t==="weapon",ra:false,ab:[],wt:"",val:"",sp:{note:"",name:"",uses:0,rest:"none",cost:"gratis"}};
  if(t==="weapon")F.wp={cat:"s",rng:"m",dice:"1d6",mag:0,dt:"cortante",props:[],vers:"1d10",rn:"",rl:""};if(t==="armor")F.ar={kind:"lig",ac:11,dex:"full",str:"",stealth:false,mag:0};
  if(t==="magic"){F.rar="comun";F.ch={max:"",rest:"long"}}if(t==="consumable")F.use={cost:"accion",txt:"",dice:"",heal:false};if(t==="gear")F.prof={on:false,roll:""};itForm(F)}
/* Modelo → objeto limpio, tal como se guarda */
function itBuild(F){const num=v=>v===""||v==null?undefined:Number(String(v).replace(",",".")),wp=F.wp&&{...F.wp,mag:+F.wp.mag,rn:num(F.wp.rn),rl:num(F.wp.rl)},ar=F.ar&&{...F.ar,ac:num(F.ar.ac),mag:+F.ar.mag,str:num(F.ar.str)},ch=F.ch&&{max:num(F.ch.max),rest:F.ch.rest};
  const sp=F.t==="weapon"&&(F.sp.note.trim()||F.sp.name.trim())?[{...F.sp,id:"sp",name:F.sp.name.trim()||tx("Habilidad especial","Special ability"),uses:F.sp.rest==="none"?0:num(F.sp.uses)||0}]:[];
  const ab=abClean([...sp,...F.ab.map(a=>({...a,uses:num(a.uses)||0,dc:num(a.dc),hit:num(a.hit)}))]),q=parseInt(F.q,10);
  return{...(F.id?{id:F.id}:{}),n:F.n.trim().slice(0,60),q:Number.isInteger(q)?Math.min(9999,Math.max(0,q)):1,note:F.note.trim().slice(0,300),eq:!!F.eq,...(ab.length?{ab}:{}),...(F.ra?{ra:true}:{}),...(F.atn&&F.ra?{atn:true}:{}),...itX({t:F.t,wp,ar,rar:F.rar,ch,use:F.use,prof:F.prof,wt:num(F.wt),val:num(String(F.val).replace(/\./g,""))})}}
function itPrev(F){const c=C(),x=itBuild(F),n=esc(x.n||tx("Sin nombre","Unnamed"));let sub="",bx="",d="";
  if(x.wp){const w=wpW(c,{...x,atn:true}),ab=(x.ab||[]).filter(a=>a.uses).map(a=>`${esc(a.name)} ${a.uses}/${a.uses}`);sub=[wpProps(x.wp)||tx("sin propiedades","no properties"),...ab,x.ra?tx("con sintonía","when attuned"):""].filter(Boolean).join(" · ");bx=sgn(w.hit);d=x.wp.dice+(w.mod?sgnS(w.mod).replace(/\s/g,""):"")+" "+dmgT(x.wp.dt)}
  else if(x.ar){sub=arNote(x.ar);d=`${tx("CA con esta armadura","AC with this armor")}: ${acWith(c,x.ar)}`}
  else if(x.use){sub=`${COST[x.use.cost]} · ×${x.q}`;d=x.use.dice?x.use.dice+(x.use.heal?" "+tx("PV","HP"):""):esc(x.use.txt.slice(0,60))}
  else if(x.t==="magic"){sub=[x.rar?lbl(RARS,x.rar):"",x.ch?tx(`${x.ch.max} cargas`,`${x.ch.max} charges`):"",...(x.ab||[]).map(a=>`${esc(a.name)} (${COST[a.cost]})`)].filter(Boolean).join(" · ")||tx("Agrega un efecto para verlo en Combate","Add an effect to see it in Combat")}
  else sub=(itLine(c,x)?itLine(c,x)+" · ":"")+tx("No sale en Combate: queda en la mochila","It doesn't appear in Combat: it stays in your bag");
  return`<span><b>${n}</b><small>${sub}</small></span>${bx?`<em>${bx}</em>`:""}${d?`<strong>${d}</strong>`:""}`}
function itForm(F){const c=C(),W=F.wp,A=F.ar,far=W&&(W.rng==="r"||W.props.includes("arr")||W.props.includes("mun"));
  const g=p=>p.split(".").reduce((o,k)=>o[k],F),id=p=>"itf-"+p.replace(/\./g,"-");
  const inp=(p,l,o={})=>`<div class="fld"><label class="lab" for="${id(p)}">${l}</label><input class="fin" id="${id(p)}" data-itf="${p}" type="text" ${o.num?`inputmode="${o.num}"`:""} maxlength="${o.max||60}" value="${esc(String(g(p)??""))}" placeholder="${esc(o.ph||"")}"></div>`;
  const area=(p,l,m,ph="")=>`<div class="fld"><label class="lab" for="${id(p)}">${l}</label><textarea class="fin" id="${id(p)}" data-itf="${p}" maxlength="${m}" rows="3" placeholder="${esc(ph)}">${esc(g(p)||"")}</textarea></div>`;
  const sel=(p,l,L)=>`<div class="fld"><label class="lab" for="${id(p)}">${l}</label><select class="fin" id="${id(p)}" data-itf="${p}">${L.map(([v,n])=>`<option value="${v}" ${String(g(p))===String(v)?"selected":""}>${n}</option>`).join("")}</select></div>`;
  const seg=(p,l,L)=>`<div class="fld"><span class="lab" id="${id(p)}-l">${l}</span><div class="seg" role="group" aria-labelledby="${id(p)}-l">${L.map(([v,n])=>`<button data-itset="${p}" data-v="${v}" aria-pressed="${String(g(p))===String(v)}">${n}</button>`).join("")}</div></div>`;
  const yn=[["false","No"],["true",tx("Sí","Yes")]],mags=[0,1,2,3].map(n=>[n,"+"+n]),T2=t=>`<h3 class="sec">${t}</h3>`,two=(...h)=>`<div class="g2">${h.join("")}</div>`,dts=DMG.map(d=>[d,dmgT(d)]),rests=[["short",tx("por descanso corto","per short rest")],["long",tx("por descanso largo","per long rest")],["day",tx("por día","per day")],["none",tx("sin límite","unlimited")]];
  const costs=ABC.map(k=>[k,COST[k]]),wv=()=>two(inp("wt",tx("Peso (lb)","Weight (lb)"),{num:"decimal",max:8}),inp("val",tx("Valor (฿)","Value (฿)"),{num:"numeric",max:16})),nm=inp("n",tx("Nombre","Name")),qt=inp("q",tx("Cantidad","Quantity"),{num:"numeric",max:4});
  let h="";
  if(F.t==="weapon")h=nm+two(seg("wp.cat",tx("Categoría","Category"),[["s",tx("Sencilla","Simple")],["m",tx("Marcial","Martial")]]),seg("wp.rng",tx("Alcance","Range"),[["m",tx("Cuerpo","Melee")],["r",tx("Distancia","Ranged")]]))
    +T2(tx("Daño","Damage"))+`<div class="g3">${sel("wp.dice",tx("Dados","Dice"),WDICE.map(d=>[d,d]))}${sel("wp.mag",tx("Bonif. mágica","Magic bonus"),mags)}${sel("wp.dt",tx("Tipo de daño","Damage type"),dts)}</div>`
    +T2(tx("Propiedades","Properties"))+`<div class="chl">${WPR.map(([k,n])=>`<button class="chip bev" data-itprop="${k}" aria-pressed="${W.props.includes(k)}">${W.props.includes(k)?"✓ ":""}${tl(n)}${k==="ver"&&W.props.includes(k)?" · "+W.vers:""}</button>`).join("")}</div>`
    +(W.props.includes("ver")?sel("wp.vers",tx("Dado a dos manos (Versátil)","Two-handed die (Versatile)"),WDICE.map(d=>[d,d])):"")+(far?two(inp("wp.rn",tx("Distancia normal (pies)","Normal range (feet)"),{num:"numeric",max:4}),inp("wp.rl",tx("Distancia larga (pies)","Long range (feet)"),{num:"numeric",max:4})):"")
    +T2(tx("Habilidad especial","Special ability"))+inp("sp.name",tx("Nombre de la habilidad","Ability name"),{max:40})+area("sp.note",tx("Qué hace","What it does"),160)+two(inp("sp.uses",tx("Usos","Uses"),{num:"numeric",max:2}),sel("sp.rest",tx("Se recuperan","They come back"),rests))+two(sel("sp.cost",tx("Cuesta","Cost"),costs),seg("ra",tx("Sintonización","Attunement"),yn))+wv()+seg("eq",tx("Equipada","Equipped"),yn);
  if(F.t==="armor")h=nm+sel("ar.kind",tx("Tipo","Type"),ARK.map(([k,n])=>[k,tl(n)]))+two(inp("ar.ac",A.kind==="esc"?tx("Bono a la CA (+N)","AC bonus (+N)"):tx("CA base","Base AC"),{num:"numeric",max:2}),sel("ar.mag",tx("Bonif. mágica","Magic bonus"),mags))
    +(A.kind==="esc"?"":seg("ar.dex",tx("Suma DES","Adds DEX"),[["full",tx("Sí","Yes")],["max2",tx("Máx. +2","Max +2")],["no","No"]]))+two(inp("ar.str",tx("Fuerza mínima","Minimum Strength"),{num:"numeric",max:2}),seg("ar.stealth",tx("Desventaja en Sigilo","Stealth disadvantage"),yn))
    +`<p class="note"><b id="itac"></b> · ${tx("es solo información: tu CA no cambia sola.","for information only: your AC doesn't change by itself.")}</p>`+area("note",tx("Nota","Note"),300)+seg("ra",tx("Sintonización","Attunement"),yn)+wv()+seg("eq",tx("Equipado","Equipped"),yn);
  if(F.t==="magic")h=nm+sel("rar",tx("Rareza","Rarity"),[["","—"],...RARS.map(([k,n])=>[k,tl(n)])])+area("note",tx("Descripción","Description"),300)+two(inp("ch.max",tx("Cargas (máximo)","Charges (maximum)"),{num:"numeric",max:2}),sel("ch.rest",tx("Se recuperan","They come back"),rests.slice(0,3).concat([["none",tx("a mano","by hand")]])))+two(seg("ra",tx("Sintonización","Attunement"),yn),seg("eq",tx("Equipado","Equipped"),yn))
    +T2(`${tx("Efectos","Effects")} ${F.ab.length}/8`)+F.ab.map((a,i)=>`<fieldset class="itab"><legend class="lab">${tx("Efecto","Effect")} ${i+1}</legend>${inp(`ab.${i}.name`,tx("Nombre","Name"),{max:40})}${two(sel(`ab.${i}.cost`,tx("Cuesta","Cost"),costs),inp(`ab.${i}.uses`,tx("Usos (0 = sin límite)","Uses (0 = unlimited)"),{num:"numeric",max:2}))}${sel(`ab.${i}.rest`,tx("Se recuperan","They come back"),rests)}
      <div class="g3">${inp(`ab.${i}.dc`,tx("CD","DC"),{num:"numeric",max:2})}${inp(`ab.${i}.hit`,tx("Ataque","Attack"),{max:3})}${inp(`ab.${i}.dmg`,tx("Daño","Damage"),{max:12,ph:"2d6+3"})}</div>${sel(`ab.${i}.type`,tx("Tipo de daño","Damage type"),[["","—"],...dts])}${area(`ab.${i}.note`,tx("Qué hace","What it does"),160)}<button class="btn danger" data-itabdel="${i}">${tx("Quitar efecto","Remove effect")}</button></fieldset>`).join("")+(F.ab.length<8?`<button class="addb" data-do="itabadd">+ ${tx("Agregar efecto","Add effect")}</button>`:"")+wv();
  if(F.t==="consumable")h=nm+two(qt,sel("use.cost",tx("Cuesta","Cost"),costs))+area("use.txt",tx("Qué hace al usarlo","What it does when used"),300)+two(inp("use.dice",tx("Dados (opcional)","Dice (optional)"),{max:12,ph:"2d4+2"}),seg("use.heal",tx("¿Curan?","Do they heal?"),yn))+wv();
  if(F.t==="gear")h=nm+qt+seg("prof.on",tx("Da competencia","Grants proficiency"),yn)+(F.prof.on?inp("prof.roll",tx("¿En qué tirada?","On which roll?")):"")+area("note",tx("Nota","Note"),300)+wv();
  if(F.t==="treasure")h=nm+qt+area("note",tx("Descripción","Description"),300)+wv();
  if(F.to)h+=T2(tx("¿Sin identificar?","Unidentified?"))+seg("hid",tx("Entregar sin identificar","Give unidentified"),yn)+(F.hid?inp("hn",tx("Nombre que verá","Name they'll see"),{ph:tx("Anillo extraño","Strange ring")})+area("hd",tx("Descripción visible","Visible description"),160)+`<p class="note">${tx("El jugador solo recibe esto. Lo de arriba queda en tu panel hasta que lo reveles.","The player only gets this. The rest stays in your panel until you reveal it.")}</p>`:"");
  const e=ITT.find(x=>x[0]===F.t),reopen=()=>itForm(F);
  show({title:F.id?tx(`Editar: ${tl(e[1]).toLowerCase()}`,`Edit: ${tl(e[1]).toLowerCase()}`):tl(e[4]),key:"itf",sheet:true,rep:true,full:true,itf:F,html:`<div class="itf">${h}</div><div class="itfoot"><span class="lab">${tx("Así se verá en Combate","How it will look in Combat")}</span><div class="itpv bev" id="itpv" aria-live="polite">${itPrev(F)}</div><div class="warn" id="itw" role="alert" hidden></div>
    <button class="btn primary bigb" data-do="itsave">${F.to?tx(`Entregar a ${F.to}`,`Give to ${F.to}`):tx("Guardar en la mochila","Save to your bag")}</button>${F.id?`<button class="btn danger" data-do="itdel">${tx("Quitar del inventario","Remove from inventory")}</button>`:""}</div>`});T.reopen=reopen;itRefresh()}
function itRefresh(){const F=T&&T.itf;if(!F||!$("itpv"))return;$("itpv").innerHTML=itPrev(F);const a=$("itac");if(a)a.textContent=tx("CA con esta armadura: ","AC with this armor: ")+acWith(C(),itBuild(F).ar)}
function itSet(p,v){const F=T.itf,L=p.split("."),k=L.pop(),o=L.reduce((o,k)=>o[k],F);o[k]=v;F.dirty=true}
function ntClean(v){const K=["hit","save","atk","react","grant","level","shop","rep","cron","prest","msg","rest"];return Array.isArray(v)?v.filter(x=>x&&K.includes(x.k)&&isInt(x.at,0,1e14)).slice(0,100).map(x=>({id:String(x.id||"").replace(/[^\w]/g,"").slice(0,16),at:x.at,k:x.k,t:String(x.t||"").replace(/<[^>]*>?/g,"").slice(0,160),go:/^[\w:]{0,24}$/.test(x.go||"")?x.go||"":""})):[]} // declarada: merge la usa al cargar
const esc=s=>String(s??"").replace(/[&<>"']/g,ch=>"&#"+ch.charCodeAt(0)+";");
function ackClean(v){return v&&typeof v==="object"&&typeof v.id==="string"&&["hit","miss","deflected","halved","void"].includes(v.res)?{id:v.id.slice(0,24),res:v.res,dmg:isInt(v.dmg,0,9999)?v.dmg:0,ac:isInt(v.ac,0,60)?v.ac:0,pet:v.pet===true,at:isInt(v.at,0,1e14)?v.at:0}:null} // función: merge() la usa antes de llegar aquí
/* ===================== HOJA DEL COLOSO Y EUFORIA (Ryuga; ver personajes/ryuga-hoja-coloso.md) =====================
   S.eu (0–6): sube con la pelea y baja si se detiene; no se gasta. S.wield: kanabo o coloso. S.lit: encendida (el kairoseki o el agua la apagan; Encender = acción adicional).
   S.bladeOff: finales de turno que faltan para que vuelva a encender tras Hoja colosal (2 = hasta el final de tu siguiente turno) */
const EU=[{k:"chispa",n:{es:"Chispa",en:"Spark"},dice:"1d10",reach:0,fx:{es:"hoja corta, parpadea",en:"short, flickering blade"}},
  {k:"llama",n:{es:"Llama",en:"Flame"},dice:"1d12",reach:5,fx:{es:"hoja larga y estable",en:"long, steady blade"}},
  {k:"tormenta",n:{es:"Tormenta",en:"Storm"},dice:"2d8",reach:5,fx:{es:"ruge y suelta chispas; luz brillante a 30 pies",en:"roars and throws sparks; bright light 30 feet"}},
  {k:"dragon",n:{es:"Dragón",en:"Dragon"},dice:"2d10",reach:10,fx:{es:"la hoja toma forma de dragón; crítico con 19–20",en:"the blade takes the shape of a dragon; critical on 19–20"}}];
const euIx=e=>e>=6?3:e>=4?2:e>=2?1:0,euSt=e=>EU[euIx(e)],euMin=[0,2,4,6];
const bladeOn=()=>!!S&&S.lit!==false&&!(S.bladeOff>0)&&!S.sea;
/* La hoja con los dados de la euforia de ahora; en Dragón, crítico con 19–20 (solo con esta arma) */
function euWeapon(w,e=S?S.eu:0){const st=euSt(e);return{...w,dice:st.dice,...(e>=6?{critMin:19}:{})}}
/* ----- Asistente ----- */
const lvCl=k=>PCLASS[CHARS_SRC[k].cls];
const lvReviews=(k,to)=>{const b=CHARS_SRC[k];return[PCLASS[b.cls],PSUB[b.sc]].flatMap(s=>(s&&s.feat[to])||[]).filter(f=>f.k==="review")};
function lvChoices(k,from,to){const cl=lvCl(k),out=[...((cl.choice||{})[to]||[])];
  if(cl.col.cantrips&&cl.col.cantrips[to]>cl.col.cantrips[from]&&!out.some(x=>x.type==="cantrip"))out.push({type:"cantrip",n:cl.col.cantrips[to]-cl.col.cantrips[from]});return out}
/* Progreso con la propuesta aplicada (lo que hará el DM al aprobar). ed: ediciones del DM (die, asi, feat, picks: false para quitar; ok: rasgos "Revisar" aprobados) */
function lvApply(P,pd,ed={}){const die=ed.die??pd.die,useA=ed.asi!==false,feat=ed.feat!==false&&pd.feat?pd.feat:null,picks=ed.picks!==false?pd.picks:{cantrips:[],fury:[]},ok=ed.ok||[];
  const asi={...(P.asi||{})};if(useA)for(const [a,n] of Object.entries(pd.asi||{}))asi[a]=(asi[a]||0)+n;const pp=P.picks||{cantrips:[],fury:[]};
  return{...P,level:pd.to,hpDice:(P.hpDice||0)+die,asi,feats:[...(P.feats||[]),...(feat?[feat]:[])],
    picks:{cantrips:[...pp.cantrips,...picks.cantrips],fury:[...pp.fury,...picks.fury]},ok:[...(P.ok||[]),...ok],
    hist:[...(P.hist||[]),{from:pd.from,to:pd.to,at:Date.now(),die,hp:0,asi:useA?pd.asi:{},feat,picks,fury:ed.fury!==false&&pd.fury?pd.fury:[],ok}],pending:null,event:null}}
/* "Esto cambia en tu ficha": compara dos fichas armadas */
function lvDiff(a,b){const L=[],add=(t,x,y)=>{if(String(x)!==String(y))L.push(`<b>${t}</b>: ${x} → ${y}`)},A=a.actions,lab={dc:tx("CD","DC"),hit:tx("ataque","attack"),dmg:tx("daño","damage"),heal:tx("curación","healing"),temp:tx("PV temporales","temp. HP"),t:tx("criaturas","creatures")};
  add(tx("Nivel","Level"),a.level,b.level);add(tx("Bono de competencia","Proficiency bonus"),sgn(a.prof),sgn(b.prof));add(tx("PV máximos","Max HP"),a.maxHp,b.maxHp);
  for(const k of ABS)add(abT(k),`${a.scores[k]} (${sgn(a.abil[k])})`,`${b.scores[k]} (${sgn(b.abil[k])})`);
  for(const k of ABS)add(SVT_(k),sgn(a.saves[k][0])+(a.saves[k][1]?" ●":""),sgn(b.saves[k][0])+(b.saves[k][1]?" ●":""));
  const sk=(c,s)=>c.abil[s[3]]+c.prof*((c.skills||{})[s[0]]||0);for(const s of SKILLS)add(tx(s[1],s[2]),sgn(sk(a,s)),sgn(sk(b,s)));
  add(INIT_(),sgn(a.init),sgn(b.init));add(tx("Velocidad","Speed"),a.speed,b.speed);add(tx("Ataques por acción","Attacks per action"),a.attacksPerAction,b.attacksPerAction);add(tx("Crítico con","Critical on"),a.critMin+"–20",b.critMin+"–20");
  for(const [id,w] of Object.entries(b.weapons||{})){const v=a.weapons[id];if(v)add(w.name,`${sgn(v.hit)} · ${v.dice}${v.mod?sgn(v.mod):""}`,`${sgn(w.hit)} · ${w.dice}${w.mod?sgn(w.mod):""}`)}
  if(b.execute)add(b.execute.name,a.execute.dice,b.execute.dice);if(b.sneak)add(b.sneak.name,a.sneak.dice,b.sneak.dice);
  if(b.frenzy)add(b.frenzy.name+tx(" (daño)"," (damage)"),"+"+a.frenzy.dmg,"+"+b.frenzy.dmg);if(b.transform)add(b.transform.name,"+"+a.transform.hitDmg,"+"+b.transform.hitDmg);
  if(b.forms)for(const [id,f] of Object.entries(b.forms))if(f.hp)add(f.name+tx(" (PV)"," (HP)"),a.forms[id].hp,f.hp);
  if(b.items)add(b.itemsName+tx(" (CD)"," (DC)"),a.itemsDc,b.itemsDc);
  for(const r of b.resources){const o=a.resources.find(x=>x.id===r.id);if(o)add(r.name,o.max,r.max);else L.push(`<b>${tx("Recurso nuevo","New resource")}</b>: ${r.name} (${r.max})`)}
  for(const x of b.actions){const o=A.find(y=>y.name===x.name&&y.cost===x.cost);if(!o){L.push(`<b>${tx("Acción nueva","New action")}</b>: ${x.name} (${COST[x.cost]})`);continue}
    for(const f of ["dc","hit","dmg","heal","temp","t"])if(x[f]!=null)add(`${x.name} (${lab[f]})`,o[f],x[f])}
  if(b.caster){const k=b.caster,o=a.caster;b.caster.slots.forEach((n,i)=>add(tx(`Espacios de nivel ${i+1}`,`Level ${i+1} slots`),o.slots[i]||0,n));
    add(tx("Trucos conocidos","Cantrips known"),o.cantrips,k.cantrips);add(tx("Conjuros preparados","Prepared spells"),o.prepared,k.prepared);add(tx("CD de conjuros","Spell save DC"),o.dc,k.dc);add(tx("Ataque de conjuro","Spell attack"),sgn(o.atk),sgn(k.atk))}
  if(b.fruit){add(tx("Voluntad (fruta)","Willpower (fruit)"),a.fruit.will,b.fruit.will);add(tx("CD de fruta","Fruit DC"),a.fruit.dc,b.fruit.dc);if(!b.fruit.noCharges)add(tx("Ataque de fruta","Fruit attack"),sgn(a.fruit.atk),sgn(b.fruit.atk))}
  if(b.level!==a.level)L.push(`<b>${tx("Puntos de sueño","Dream Points")}</b>: ${tx(`se renuevan a ${b.level}`,`renewed to ${b.level}`)}`);
  for(const g of b.gained)if(!a.gained.some(x=>x.n===g.n))L.push(`<b>${g.feat?tx("Dote","Feat"):tx("Rasgo nuevo","New feature")}</b>: ${g.n}${g.sum?" — "+g.sum:""}`);
  return L}
/* ----- DM (vista Mesa) ----- */
const lvAsiTxt=a=>Object.entries(a||{}).map(([k,n])=>`+${n} ${abT(k)}`).join(", ");
const lvPickTxt=p=>[...(p.cantrips||[]).map(id=>SPELLS[id]?SPELLS[id].n:id),...(p.fury||[]).map(id=>{const f=FURY.find(x=>x.id===id);return f?tl(f.n):id})].join(", ");
function lvHist(k,h){const fe=h.feat&&featById(h.feat.id),rv=lvReviews(k,h.to).filter(f=>h.ok.includes(f.id)).map(f=>tl(f.n));
  return`<p class="note"><b>${tx("Nivel","Level")} ${h.from} → ${h.to}</b>${h.at?" · "+new Date(h.at).toLocaleDateString(look.lang):""} · +${h.hp} ${tx("PV","HP")}${h.die?` (${tx("dado","die")} ${h.die})`:""}${lvAsiTxt(h.asi)?" · "+lvAsiTxt(h.asi):""}${fe?` · ${tx("dote","feat")} ${fe.n}${h.feat.ab?` (+1 ${abT(h.feat.ab)})`:""}`:""}${lvPickTxt(h.picks)?" · "+lvPickTxt(h.picks):""}${h.fury&&h.fury.length?" · "+tx("furia","fury")+": "+furyNames(h.fury):""}${rv.length?` · ${tx("revisado","reviewed")}: ${rv.join(", ")}`:""}</p>`}
/* Aviso en el encabezado del jugador mientras hay una subida en curso */
/* ===================== PRESTIGIO ===================== */
/* Solo el DM lo cambia: vive en progress/{k} (prestige y plog, el más nuevo primero), donde el jugador solo puede escribir su propuesta de nivel */
const prestOf=k=>(PROG[k]||{}).prestige||0;
const rarN=r=>(RARITY.find(x=>x[2]===r)||[""])[0];
const plogT=o=>o.note?o.note+(o.r&&!o.note.includes("(")?` (${rarN(o.r).toLowerCase()})`:""):o.r?tx(`Avance ${rarN(o.r).toLowerCase()}`,`${rarN(o.r)} advancement`):o.n>0?tx("Del DM","From the DM"):tx("Ajuste del DM","DM adjustment");
/* Los dos historiales (Perfil y Tripulación): D = S.dlog, P = progress.plog. Fecha, sesión, en qué y cuánto; n = cuántas líneas. more(k): el botón Ver todo de cada página */
const histRows=(L,n)=>`<div class="hst">${L.slice(0,n).map(o=>`<div><span>${esc(o.t??plogT(o))}<small>${[o.at?new Date(o.at).toLocaleDateString(tx("es","en"),{day:"numeric",month:"short",year:"numeric"}):"",o.sess?tx("Sesión","Session")+" "+o.sess:""].filter(Boolean).join(" · ")}</small></span><b class="${o.n<0?"neg":"pos"}">${o.n<0?"−"+(-o.n):"+"+o.n}</b></div>`).join("")}</div>`;
const histHtml=(D,P,more,none)=>D.length||P.length?[["dream",tx("Puntos de sueño","Dream Points"),D],["prest",tx("Prestigio","Prestige"),P]].filter(x=>x[2].length).map(([k,t,L])=>`<h3>${t}</h3>${histRows(L,5)}${L.length>5?more(k,L):""}`).join(""):`<p class="note">${none}</p>`;
/* ===================== TÉCNICAS DE FURIA ===================== */
/* Se elige exactamente furyN. Se pide al abrir la ficha si las que conoces no cuadran con tu competencia (Kalgo traía 4 con +3)
   o si el DM lo permite desde Mesa (progress.furyOpen; S.furyDone recuerda el desbloqueo ya usado, porque el jugador no escribe progress) */
const furyNames=ids=>ids.map(id=>{const f=FURY.find(x=>x.id===id);return f?tl(f.n):id}).join(", ");
/* Un objeto del formulario que no se puede guardar: [mensaje, id de la casilla]; null si está bien */
function itBad(F,x){
  if(!x.n)return[tx("Escribe el nombre.","Enter the name."),"itf-n"];
  for(const [v,id] of [[F.use&&F.use.dice,"itf-use-dice"],...F.ab.map((a,i)=>[a.dmg,`itf-ab-${i}-dmg`])])if(v&&!DICER.test(String(v).replace(/\s/g,"").toLowerCase()))return[tx("Escribe los dados así: 2d4+2.","Write the dice like this: 2d4+2."),id];
  if(F.t==="magic"&&F.ab.some(a=>!String(a.name||"").trim()))return[tx("Ponle nombre a cada efecto.","Give each effect a name.")];
  return null}
