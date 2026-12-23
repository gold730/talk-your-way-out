// Things in the background that say what the Bouncer cares about, for players who look around.
// Wet socks: ask how he is. The dancer: be honest about wanting in. He grumbles about the rest himself.
(function (root) {
  const { rgb } = root.Pixel;
  const C = Object.fromEntries(Object.entries({ K: "#120c1c", p: "#5b5078", P: "#706c9f", s: "#443f6d", c: "#e8a33d", C: "#8a4a2f", w: "#b195b4", g: "#7fc0bd", G: "#3a3d68", r: "#a3246f", d: "#7f8fbd" }).map(([k, v]) => [k, rgb(v)]));
  // Hung by the cuff from the cable, toe pointing out
  const SOCK = [
    "..rr......", ".KrrKKK...", "KwwwwwwK..", "KwPwPwPK..", "KwwwwwwK..", "KggggggK..", "KwwwwwwK..", "KggggggK..", "KwwwwwwK..", "KPwwwwwwK.", "KPPwwwwwwK", ".KPPwwwggK", "..KKPPPgK.", "....KKKK..",
  ];
  const DANCE = [
    ["...KK....", "...KK..K.", "..KKKKK..", ".KKKKK...", "K.KKKK...", "..KKKK...", "..KKKK...", "..KK.KK..", ".KK...KK."],
    ["....KK...", ".K..KK...", "..KKKKK..", "...KKKKK.", "...KKKK.K", "...KKKK..", "...KKKK..", "..KK.KK..", ".KK...KK."],
  ];
  function paint(L, f, calm) {
    // His spare socks, drying in the rain, which isn't going well
    L.stamp(109, 21, SOCK, C); L.stamp(117, 25, SOCK, C);
    const t = calm ? 0 : f % 30; if (t < 14) L.rect(115, 35 + Math.floor((t * t) / 4), 1, 2, C.d);
    // Someone having a better night than him, behind the glass
    const beat = calm ? 0 : Math.floor(f / 6) & 1;
    L.stamp(251, 65 - beat, DANCE[beat], C); L.rect(251, 73, 9, 2, C.K);
    L.stamp(280, 65 - (1 - beat), DANCE[1 - beat], C); L.rect(280, 73, 9, 2, C.K);
  }
  root.Hints = { paint };
})(typeof window === "undefined" ? globalThis : window);
