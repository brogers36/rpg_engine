/* Demo music: six songs taken as they are from the games (src/audio.js): intro, coast, battle, boss, cave, lof. */
NB.addSongs({
 intro:{bpm:66,loop:1,ch:[
  {w:'triangle',v:.5,t:'E5 - - - D5 - C5 - | A4 - - - - - - - | G4 - - - A4 - C5 - | D5 - - - E5 - - - | E5 - - - G5 - E5 - | D5 - C5 - A4 - - - | C5 - D5 - E5 - G5 - | A5 - - - - - - -'},
  {w:'square',v:.06,t:'A3 - E4 - A4 - E4 - | F3 - C4 - F4 - C4 - | G3 - D4 - G4 - D4 - | E3 - B3 - E4 - B3 - | A3 - E4 - A4 - E4 - | F3 - C4 - F4 - C4 - | G3 - D4 - G4 - D4 - | A3 - E4 - A4 - - -'},
  {w:'triangle',v:.45,t:'A2 - - - - - - - | F2 - - - - - - - | G2 - - - - - - - | E2 - - - - - - - | A2 - - - - - - - | F2 - - - - - - - | G2 - - - - - - - | A2 - - - - - - -'}]},
 coast:{bpm:104,loop:1,ch:[
  {w:'square',v:.13,t:'D5 - F#5 A5 B5 - A5 - | F#5 - E5 D5 E5 - - - | D5 - F#5 A5 D6 - B5 A5 | B5 - - - A5 - - - | G5 - F#5 E5 F#5 - A5 - | B5 - A5 F#5 E5 - - - | D5 E5 F#5 A5 B5 - A5 F#5 | E5 - - - D5 - - -'},
  {w:'triangle',v:.5,t:'D3 . A3 . D3 . A3 . | B2 . F#3 . B2 . F#3 . | G2 . D3 . G2 . D3 . | A2 . E3 . A2 . E3 . | G2 . D3 . G2 . D3 . | B2 . F#3 . B2 . F#3 . | G2 . D3 . A2 . E3 . | D3 . A2 . D3 - - .'},
  {w:'square',v:.04,t:'F#4 A4 D5 A4 F#4 A4 D5 A4 | D4 F#4 B4 F#4 D4 F#4 B4 F#4 | D4 G4 B4 G4 D4 G4 B4 G4 | E4 A4 C#5 A4 E4 A4 C#5 A4'},
  {d:1,v:.5,t:'k . h . s . h . | k . h k s . h h'}]},
 battle:{bpm:150,loop:1,ch:[
  {w:'square',v:.12,t:'E5 - G5 - B5 - A5 G5 | F#5 - E5 - D5 - E5 - | E5 - G5 - B5 - D6 - | C6 - B5 - A5 - B5 - | C6 - B5 - A5 - G5 - | A5 - G5 - F#5 - D5 - | E5 G5 B5 G5 E5 G5 B5 D6 | E6 - - - B5 - - -'},
  {w:'triangle',v:.55,t:'E2 E3 E2 E3 E2 E3 E2 E3 | D2 D3 D2 D3 D2 D3 D2 D3 | C2 C3 C2 C3 C2 C3 C2 C3 | A2 A3 A2 A3 A2 A3 A2 A3 | C2 C3 C2 C3 C2 C3 C2 C3 | D2 D3 D2 D3 D2 D3 D2 D3 | E2 E3 E2 E3 E2 E3 E2 E3 | B2 B3 B2 B3 B2 B3 B2 B3'},
  {w:'square',v:.04,t:'B4 . B4 . B4 . B4 . | A4 . A4 . A4 . A4 . | G4 . G4 . G4 . G4 . | E4 . E4 . E4 . E4 .'},
  {d:1,v:.55,t:'k h s h k k s h'}]},
 boss:{bpm:160,loop:1,ch:[
  {w:'square',v:.12,t:'D5 - F5 - A5 - G#5 - | A5 - - - D5 - - - | C5 - E5 - G5 - F5 - | E5 - - - A4 - - - | Bb4 - D5 - F5 - E5 - | F5 - G5 - A5 - - - | D6 - C6 - A5 - F5 - | E5 - - - A5 - - -'},
  {w:'sawtooth',v:.07,t:'D2 D2 D3 D2 D2 D3 D2 D3 | D2 D2 D3 D2 D2 D3 D2 D3 | C2 C2 C3 C2 C2 C3 C2 C3 | A1 A1 A2 A1 A1 A2 A1 A2 | Bb1 Bb1 Bb2 Bb1 Bb1 Bb2 Bb1 Bb2 | F2 F2 F3 F2 F2 F3 F2 F3 | D2 D2 D3 D2 D2 D3 D2 D3 | A1 A1 A2 A1 A1 A2 C#3 E3'},
  {w:'triangle',v:.45,t:'D3 - - - D3 - - - | D3 - - - D3 - - - | C3 - - - C3 - - - | A2 - - - A2 - - - | Bb2 - - - Bb2 - - - | F2 - - - F2 - - - | D3 - - - D3 - - - | A2 - - - A2 - - -'},
  {d:1,v:.6,t:'k k s h k k s s'}]},
 cave:{bpm:76,loop:1,ch:[
  {w:'square',v:.09,t:'A4 - - - C5 - - - | B4 - - - E4 - - - | A4 - - - E5 - D5 - | C5 - - - - - - - | F4 - - - A4 - - - | G4 - - - E4 - - - | A4 - C5 - B4 - G4 - | A4 - - - - - - -'},
  {w:'triangle',v:.5,t:'A2 - - - A2 - - - | G2 - - - G2 - - - | F2 - - - F2 - - - | E2 - - - E2 - - - | F2 - - - F2 - - - | G2 - - - G2 - - - | F2 - - - E2 - - - | A2 - - - A2 - - -'},
  {d:1,v:.35,t:'k . . . . . h . | . . h . . . . .'}]},
 lof:{bpm:84,loop:1,ch:[
  {w:'triangle',v:.55,t:'G4 - B4 D5 E5 - D5 - | B4 - A4 G4 A4 - - - | G4 - B4 D5 G5 - E5 D5 | E5 - - - D5 - - - | C5 - B4 A4 B4 - D5 - | E5 - D5 B4 A4 - - - | G4 A4 B4 D5 E5 - D5 B4 | A4 - - - G4 - - -'},
  {w:'square',v:.05,t:'B3 D4 G4 D4 B3 D4 G4 D4 | B3 E4 G4 E4 B3 E4 G4 E4 | C4 E4 G4 E4 C4 E4 G4 E4 | D4 F#4 A4 F#4 D4 F#4 A4 F#4'},
  {w:'triangle',v:.4,t:'G2 - D3 - G2 - D3 - | E2 - B2 - E2 - B2 - | C3 - G2 - C3 - G2 - | D3 - A2 - D3 - A2 -'},
  {d:1,v:.3,t:'k . . . h . . . | k . . . h . h .'}]}
});
