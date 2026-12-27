/* ============================================================
   Ñampulkafe on Nodnarb · the words of the cave's three fights (src/namch1.js), for foes.js
   ============================================================ */
/* Copied character for character from Ñampulkafe (brogers36/nampulkafe, commit 068464d) by a script; the few places
   where a line had to change for Nodnarb are listed at the top of compat.js. No Mapudungun here is new. */

/* what the two guardians and the oath say as they act, in the order the game has them (es, en, es, en...) */
const NM_FW={
  n1kam:[' toca, y la orden de callar te atraviesa',
    ' tolls, and the order to be quiet goes right through you'],
  n1thi:['mete tu palabra en la jaula: brilla ahí adentro, con las otras (−✦). Si cae, la recuperas.',
    'puts your word in its cage: it glows in there with the others (−✦). If it falls, you get it back.',
    'se arrima la jaula al pecho y se calienta con los cantos (+',
    'holds the cage to its chest and warms itself with the songs (+'],
  open:['Las costillas de Ülkantulayay se quiebran y se abren. Los cantos del lof empiezan a salirse: se oyen, bajito, todos a la vez.',
    'The ribs of Ülkantulayay crack and open. The songs of the lof begin to get out: you can hear them, softly, all at once.'],
  n1oat2:[' estira la mano para agarrar los cantos que se le escapan, y te araña',
    ' stretches out its hand to catch the songs that are getting away, and claws you',
    'Un canto pasa a tu lado, tibio: te devuelve una palabra (+✦).',
    'A song goes by you, warm: it gives you back a word (+✦).'],
  n1oat:[' dice su nombre con la voz de Pewenray, y por un momento se te olvida qué ibas a decir',
    ' says its name in Pewenray\'s voice, and for a moment you forget what you were going to say',
    'cierra las costillas sobre los cantos robados y se repone (+',
    'closes its ribs over the stolen songs and recovers (+']};
/* the words in the cage come back */
const NM_CAGE=N('La jaula se abre al caer: tus palabras vuelven a ti (+✦).','The cage springs open as it falls: your words come back to you (+✦).');
/* the oath's question is the oath itself (the game's kyBossQ) */
const NM_OATHQ=[{q:{m:'___',es:'Pewenray juró: «mis hijos no cantarán». ¿Cómo lo dijo?',en:'Pewenray swore: "my children will not sing". How did she say it?'},o:['Ülkantulayay tañi pu püñeñ.','Ülkantupe tañi pu püñeñ.','Ülkantulayan.'],a:'Ülkantulayay tañi pu püñeñ.',w:1},
      {q:{m:'___',es:'Para deshacerlo, con el mismo amor: «que canten mis hijos».',en:'To undo it, with the same love: "let my children sing".'},o:['Ülkantupe tañi pu püñeñ.','Ülkantulayay tañi pu püñeñ.','Ülkantuan tañi pu püñeñ.'],a:'Ülkantupe tañi pu püñeñ.',w:1}];;
function nmToll(){try{const c=AU.c;if(!c)return;const t=c.currentTime;for(const [k,v,d] of [[1,.5,1.8],[2.02,.3,1.3],[2.41,.22,1],[3.03,.16,.8],[4.17,.12,.5],[5.43,.08,.35]]){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=196*k;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AU.sfx);o.start(t);o.stop(t+d+.05)}}catch(e){}}
