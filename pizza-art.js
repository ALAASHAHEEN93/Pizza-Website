/* =========================================================
   Pizza art: realistic SVG dough, sauces and toppings.
   Shared filters/gradients live in one hidden sprite; pizzas and
   topping pieces reference them with url(#…) and <use href="#…">.
   ========================================================= */

const PizzaArt = (() => {
  const SPRITE = `
<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false">
  <defs>
    <!-- Irregular, hand-stretched edges -->
    <filter id="f-wobble" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="t"/>
      <feDisplacementMap in="SourceGraphic" in2="t" scale="9" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="f-wobble-soft" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="9" result="t"/>
      <feDisplacementMap in="SourceGraphic" in2="t" scale="7" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <!-- Food texture: multiplies fine noise into whatever it's applied to -->
    <filter id="f-grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="2" result="n"/>
      <feColorMatrix in="n" type="saturate" values="0" result="m"/>
      <feComponentTransfer in="m" result="s">
        <feFuncR type="linear" slope="0.55" intercept="0.62"/>
        <feFuncG type="linear" slope="0.55" intercept="0.62"/>
        <feFuncB type="linear" slope="0.55" intercept="0.62"/>
        <feFuncA type="linear" slope="0" intercept="1"/>
      </feComponentTransfer>
      <feBlend in="SourceGraphic" in2="s" mode="multiply" result="b"/>
      <feComposite in="b" in2="SourceGraphic" operator="in"/>
    </filter>
    <filter id="f-grain-strong" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="4" seed="7" result="n"/>
      <feColorMatrix in="n" type="saturate" values="0" result="m"/>
      <feComponentTransfer in="m" result="s">
        <feFuncR type="linear" slope="0.9" intercept="0.45"/>
        <feFuncG type="linear" slope="0.9" intercept="0.45"/>
        <feFuncB type="linear" slope="0.9" intercept="0.45"/>
        <feFuncA type="linear" slope="0" intercept="1"/>
      </feComponentTransfer>
      <feBlend in="SourceGraphic" in2="s" mode="multiply" result="b"/>
      <feComposite in="b" in2="SourceGraphic" operator="in"/>
    </filter>
    <filter id="f-blur1"><feGaussianBlur stdDeviation="1"/></filter>
    <filter id="f-blur2"><feGaussianBlur stdDeviation="2.2"/></filter>
    <filter id="f-blur4"><feGaussianBlur stdDeviation="4"/></filter>

    <!-- Dough -->
    <radialGradient id="g-crust" cx="50%" cy="48%" r="50%">
      <stop offset="0" stop-color="#f1d29a"/>
      <stop offset=".78" stop-color="#ecc27c"/>
      <stop offset=".86" stop-color="#e0a557"/>
      <stop offset=".93" stop-color="#c9843a"/>
      <stop offset=".98" stop-color="#a45f24"/>
      <stop offset="1" stop-color="#7d4317"/>
    </radialGradient>
    <radialGradient id="g-base" cx="50%" cy="45%" r="50%">
      <stop offset="0" stop-color="#f7efe0"/>
      <stop offset=".7" stop-color="#f1e4cb"/>
      <stop offset="1" stop-color="#e6cfa6"/>
    </radialGradient>

    <!-- Sauces -->
    <radialGradient id="g-marinara" cx="45%" cy="42%" r="55%">
      <stop offset="0" stop-color="#c8321f"/><stop offset=".7" stop-color="#b3251a"/><stop offset="1" stop-color="#8f1a10"/>
    </radialGradient>
    <radialGradient id="g-garlic" cx="45%" cy="42%" r="55%">
      <stop offset="0" stop-color="#fbf7ee"/><stop offset=".75" stop-color="#f1e9d8"/><stop offset="1" stop-color="#e3d5b9"/>
    </radialGradient>
    <radialGradient id="g-pesto" cx="45%" cy="42%" r="55%">
      <stop offset="0" stop-color="#5f8a2c"/><stop offset=".7" stop-color="#4c7421"/><stop offset="1" stop-color="#365716"/>
    </radialGradient>
    <radialGradient id="g-bbq" cx="45%" cy="42%" r="55%">
      <stop offset="0" stop-color="#7a3015"/><stop offset=".7" stop-color="#62240e"/><stop offset="1" stop-color="#461808"/>
    </radialGradient>

    <!-- Toppings -->
    <radialGradient id="g-pep" cx="45%" cy="42%" r="55%">
      <stop offset="0" stop-color="#c63b26"/><stop offset=".7" stop-color="#ac2a1b"/><stop offset=".9" stop-color="#8a1c11"/><stop offset="1" stop-color="#5c120a"/>
    </radialGradient>
    <radialGradient id="g-mozz" cx="42%" cy="38%" r="60%">
      <stop offset="0" stop-color="#fffef9"/><stop offset=".6" stop-color="#fbf4e2"/><stop offset="1" stop-color="#efdcb4"/>
    </radialGradient>
    <linearGradient id="g-basil" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4fa33a"/><stop offset=".55" stop-color="#2f7d25"/><stop offset="1" stop-color="#1f5a18"/>
    </linearGradient>
    <linearGradient id="g-mush" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ead8bf"/><stop offset=".6" stop-color="#d4b893"/><stop offset="1" stop-color="#b89670"/>
    </linearGradient>
    <radialGradient id="g-olive" cx="40%" cy="35%" r="65%">
      <stop offset="0" stop-color="#4a4541"/><stop offset=".55" stop-color="#211e1c"/><stop offset="1" stop-color="#0d0c0b"/>
    </radialGradient>
    <radialGradient id="g-tom" cx="45%" cy="40%" r="58%">
      <stop offset="0" stop-color="#ff7a5c"/><stop offset=".6" stop-color="#ef4b32"/><stop offset="1" stop-color="#b8261a"/>
    </radialGradient>
    <linearGradient id="g-steel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#b6bdc4"/><stop offset="1" stop-color="#7c858e"/>
    </linearGradient>

    <symbol id="t-pepperoni" viewBox="0 0 100 100">
      <g filter="url(#f-grain)">
        <circle cx="50" cy="50" r="46" fill="url(#g-pep)"/>
        <circle cx="50" cy="50" r="44" fill="none" stroke="#4a0e07" stroke-width="3" opacity=".55" filter="url(#f-blur1)"/>
        <g fill="#f0b29c" opacity=".75">
          <ellipse cx="34" cy="36" rx="5" ry="3.5"/><ellipse cx="62" cy="30" rx="3.5" ry="2.5"/><ellipse cx="66" cy="60" rx="5" ry="3.8"/>
          <ellipse cx="40" cy="66" rx="4" ry="3"/><ellipse cx="52" cy="48" rx="3" ry="2.2"/><ellipse cx="24" cy="54" rx="2.6" ry="2"/>
          <ellipse cx="76" cy="44" rx="2.4" ry="1.8"/><ellipse cx="54" cy="76" rx="3" ry="2"/>
        </g>
        <g fill="#7a160d" opacity=".6"><circle cx="46" cy="28" r="2.2"/><circle cx="70" cy="74" r="2.6"/><circle cx="28" cy="72" r="1.8"/></g>
        <ellipse cx="40" cy="32" rx="16" ry="7" fill="#fff" opacity=".18" transform="rotate(-25 40 32)" filter="url(#f-blur2)"/>
      </g>
    </symbol>

    <symbol id="t-mozzarella" viewBox="0 0 100 100">
      <g filter="url(#f-wobble-soft)">
        <g filter="url(#f-grain)">
          <path d="M50 8c20 0 36 12 40 30 4 20-6 40-24 48-16 7-38 4-50-10C5 63 6 42 14 27 21 15 34 8 50 8z" fill="url(#g-mozz)"/>
          <g fill="#c8893f" opacity=".45" filter="url(#f-blur2)"><circle cx="66" cy="62" r="7"/><circle cx="32" cy="38" r="4"/><circle cx="58" cy="28" r="3"/></g>
          <path d="M26 36c8-12 26-18 40-12" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9" filter="url(#f-blur1)"/>
        </g>
      </g>
    </symbol>

    <symbol id="t-mushroom" viewBox="0 0 100 100">
      <g filter="url(#f-grain)">
        <path d="M10 54C9 30 28 12 50 12s41 18 40 42c0 6-5 9-10 8-4-1-8-1-12 2l-4 22c-1 5-6 7-14 7s-13-2-14-7l-4-22c-4-3-8-3-12-2-5 1-10-2-10-8z" fill="url(#g-mush)"/>
        <path d="M14 52C15 32 31 18 50 18s35 14 36 34" stroke="#8a613b" stroke-width="3" fill="none" opacity=".6"/>
        <path d="M40 64l3 22M50 64v24M60 64l-3 22" stroke="#b08a63" stroke-width="2" opacity=".5"/>
        <path d="M10 54C9 30 28 12 50 12s41 18 40 42" stroke="#6e4a2a" stroke-width="3" fill="none" opacity=".7"/>
        <ellipse cx="38" cy="30" rx="14" ry="5" fill="#fff" opacity=".25" transform="rotate(-20 38 30)" filter="url(#f-blur2)"/>
      </g>
    </symbol>

    <symbol id="t-basil" viewBox="0 0 100 100">
      <g filter="url(#f-grain)">
        <path d="M50 95C22 82 8 56 17 28 22 13 36 5 50 6c14-1 28 7 33 22 9 28-5 54-33 67z" fill="url(#g-basil)"/>
        <path d="M50 95C22 82 8 56 17 28" stroke="#163f11" stroke-width="2.5" fill="none" opacity=".6"/>
        <path d="M50 92Q48 50 50 10" stroke="#7cc464" stroke-width="2.4" fill="none" opacity=".85"/>
        <path d="M49 34Q38 28 30 30M49 50Q36 44 25 47M49 66Q38 62 30 66M50 34Q61 28 70 30M50 50Q63 44 74 47M50 66Q61 62 70 66" stroke="#7cc464" stroke-width="1.4" fill="none" opacity=".6"/>
        <path d="M28 22c8-10 20-13 28-12" stroke="#d7f5c4" stroke-width="5" fill="none" stroke-linecap="round" opacity=".35" filter="url(#f-blur1)"/>
      </g>
    </symbol>

    <symbol id="t-olives" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="33" fill="none" stroke="url(#g-olive)" stroke-width="27"/>
      <circle cx="50" cy="50" r="20" fill="none" stroke="#000" stroke-width="3" opacity=".35"/>
      <path d="M26 36a28 28 0 0 1 20-16" stroke="#9b948c" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7" filter="url(#f-blur1)"/>
    </symbol>

    <symbol id="t-onion" viewBox="0 0 100 100">
      <g filter="url(#f-wobble-soft)">
        <path d="M12 64a38 38 0 0 1 76 0" stroke="#7d2f74" stroke-width="10" fill="none" stroke-linecap="round"/>
        <path d="M12 64a38 38 0 0 1 76 0" stroke="#b25aa6" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>
        <path d="M21 64a29 29 0 0 1 58 0" stroke="#f4dff0" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/>
        <path d="M28 64a22 22 0 0 1 44 0" stroke="#a24a95" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
      </g>
    </symbol>

    <symbol id="t-peppers" viewBox="0 0 100 100">
      <g filter="url(#f-wobble-soft)">
        <path d="M50 12c15-5 31 5 35 20 5 18-3 38-19 47-13 8-29 6-39-5C16 63 12 43 20 29c6-10 18-14 30-17z" fill="none" stroke="#2f8a2c" stroke-width="13"/>
        <path d="M50 12c15-5 31 5 35 20 5 18-3 38-19 47" fill="none" stroke="#1e5f1c" stroke-width="3" opacity=".6"/>
        <path d="M30 26c7-6 16-9 26-7" stroke="#b9f0a4" stroke-width="4" fill="none" stroke-linecap="round" opacity=".65" filter="url(#f-blur1)"/>
      </g>
    </symbol>

    <symbol id="t-tomato" viewBox="0 0 100 100">
      <g filter="url(#f-grain)">
        <circle cx="50" cy="50" r="45" fill="#c42a1c"/>
        <circle cx="50" cy="50" r="39" fill="url(#g-tom)"/>
        <g fill="#ffb59e" opacity=".55"><path d="M50 50L50 16A34 34 0 0 1 80 36z"/><path d="M50 50L80 64A34 34 0 0 1 50 84z"/><path d="M50 50L20 64A34 34 0 0 1 20 36z"/></g>
        <g fill="#e8d36a"><ellipse cx="60" cy="30" rx="3" ry="4.5"/><ellipse cx="68" cy="38" rx="3" ry="4.5"/><ellipse cx="68" cy="62" rx="3" ry="4.5"/><ellipse cx="58" cy="72" rx="3" ry="4.5"/><ellipse cx="32" cy="58" rx="3" ry="4.5"/><ellipse cx="32" cy="42" rx="3" ry="4.5"/></g>
        <circle cx="50" cy="50" r="7" fill="#ffd0bf" opacity=".8"/>
        <ellipse cx="38" cy="28" rx="13" ry="5" fill="#fff" opacity=".35" transform="rotate(-30 38 28)" filter="url(#f-blur1)"/>
      </g>
    </symbol>

    <!-- Ladle used for the sauce-spreading animation -->
    <symbol id="t-ladle" viewBox="-20 -60 160 160" overflow="visible">
      <path d="M70 30L150 -55" stroke="url(#g-steel)" stroke-width="9" stroke-linecap="round"/>
      <circle cx="50" cy="50" r="40" fill="url(#g-steel)"/>
      <circle cx="50" cy="50" r="33" fill="#7d858d" opacity=".35"/>
      <ellipse cx="38" cy="36" rx="14" ry="7" fill="#fff" opacity=".7" transform="rotate(-35 38 36)" filter="url(#f-blur1)"/>
    </symbol>
  </defs>
</svg>`;

  function installSprite() {
    if (document.getElementById("pizza-art-sprite")) return;
    const holder = document.createElement("div");
    holder.id = "pizza-art-sprite";
    holder.innerHTML = SPRITE;
    document.body.prepend(holder);
  }

  // Small seeded RNG so a given pizza always gets the same char spots
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const f = (n) => n.toFixed(1);

  // Floured, hand-stretched dough for the middle of the pizza (viewBox 0 0 200 200).
  // The baked, leopard-spotted rim is a real photo (images/crust.jpg) layered on top.
  function dough(seed = 1) {
    const r = rng(seed);
    let flour = "", bubbles = "";
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 70;
      flour += `<ellipse cx="${f(100 + Math.cos(a) * d)}" cy="${f(100 + Math.sin(a) * d)}" rx="${f(5 + r() * 14)}" ry="${f(3 + r() * 8)}" transform="rotate(${f(r() * 180)} ${f(100 + Math.cos(a) * d)} ${f(100 + Math.sin(a) * d)})" fill="#fffdf8" opacity="${f(0.25 + r() * 0.35)}"/>`;
    }
    for (let i = 0; i < 9; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 62;
      const x = 100 + Math.cos(a) * d, y = 100 + Math.sin(a) * d, rr = 2 + r() * 4;
      bubbles += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="#fff8ea" opacity=".7"/><circle cx="${f(x + rr * .3)}" cy="${f(y + rr * .35)}" r="${f(rr)}" fill="none" stroke="#cdb48c" stroke-width=".8" opacity=".55"/>`;
    }
    return `
      <g filter="url(#f-grain-strong)">
        <g filter="url(#f-wobble)"><circle cx="100" cy="100" r="88" fill="url(#g-base)"/></g>
        <g filter="url(#f-blur4)">${flour}</g>
        <g filter="url(#f-blur1)">${bubbles}</g>
        <g fill="#fff" opacity=".8">${Array.from({ length: 70 }, () => `<circle cx="${f(30 + r() * 140)}" cy="${f(30 + r() * 140)}" r="${f(0.4 + r() * 0.9)}"/>`).join("")}</g>
      </g>`;
  }

  function spiral(turns = 4.5, rMax = 66, steps = 140) {
    let d = "";
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, a = t * turns * Math.PI * 2, rr = 3 + t * rMax;
      d += (i ? "L" : "M") + f(100 + Math.cos(a) * rr) + " " + f(100 + Math.sin(a) * rr);
    }
    return d;
  }

  const SAUCE_ART = {
    marinara: () => `
      <g filter="url(#f-wobble)"><circle cx="100" cy="100" r="76" fill="url(#g-marinara)"/></g>
      <g fill="#7e150c" opacity=".45" filter="url(#f-blur2)">
        <circle cx="74" cy="82" r="8"/><circle cx="126" cy="70" r="6"/><circle cx="118" cy="128" r="9"/><circle cx="80" cy="126" r="6"/><circle cx="104" cy="98" r="5"/>
      </g>
      <g fill="#e0573c" opacity=".6" filter="url(#f-blur1)">
        <circle cx="90" cy="70" r="3"/><circle cx="136" cy="100" r="2.5"/><circle cx="66" cy="108" r="2.8"/><circle cx="110" cy="140" r="2.2"/><circle cx="104" cy="116" r="2"/>
      </g>
      <path d="${spiral(3.5, 64)}" stroke="#d64a30" stroke-width="3" fill="none" opacity=".25" filter="url(#f-blur1)"/>
      <ellipse cx="82" cy="70" rx="22" ry="8" fill="#fff" opacity=".12" transform="rotate(-25 82 70)" filter="url(#f-blur4)"/>`,
    garlic: () => `
      <g filter="url(#f-wobble)"><circle cx="100" cy="100" r="76" fill="url(#g-garlic)"/></g>
      <path d="${spiral(4.5, 66)}" stroke="#d8c9aa" stroke-width="4" fill="none" opacity=".55" transform="translate(1.5 2)" filter="url(#f-blur1)"/>
      <path d="${spiral(4.5, 66)}" stroke="#fffdf7" stroke-width="5" fill="none" opacity=".9" filter="url(#f-blur1)"/>
      <g fill="#3a332c" opacity=".55"><circle cx="80" cy="84" r=".9"/><circle cx="118" cy="76" r=".8"/><circle cx="126" cy="120" r="1"/><circle cx="92" cy="128" r=".8"/><circle cx="104" cy="102" r=".7"/><circle cx="70" cy="112" r=".8"/></g>`,
    pesto: () => `
      <g filter="url(#f-wobble)"><circle cx="100" cy="100" r="76" fill="url(#g-pesto)"/></g>
      <g fill="#24400c" opacity=".55" filter="url(#f-blur1)">
        <circle cx="76" cy="80" r="4"/><circle cx="120" cy="74" r="3"/><circle cx="126" cy="122" r="5"/><circle cx="86" cy="128" r="3.5"/><circle cx="102" cy="102" r="3"/><circle cx="64" cy="104" r="2.5"/><circle cx="140" cy="98" r="3"/>
      </g>
      <g fill="#9cbf55" opacity=".6"><circle cx="90" cy="92" r="1.6"/><circle cx="112" cy="88" r="1.4"/><circle cx="116" cy="112" r="1.8"/><circle cx="80" cy="112" r="1.3"/><circle cx="130" cy="84" r="1.2"/><circle cx="96" cy="140" r="1.5"/></g>
      <g fill="#d8cf5a" opacity=".3" filter="url(#f-blur2)"><circle cx="86" cy="72" r="6"/><circle cx="128" cy="108" r="5"/><circle cx="96" cy="120" r="4"/></g>`,
    bbq: () => `
      <g filter="url(#f-wobble)"><circle cx="100" cy="100" r="76" fill="url(#g-bbq)"/></g>
      <path d="${spiral(3.5, 64)}" stroke="#a3462a" stroke-width="3" fill="none" opacity=".35" filter="url(#f-blur1)"/>
      <ellipse cx="84" cy="72" rx="24" ry="8" fill="#fff" opacity=".14" transform="rotate(-25 84 72)" filter="url(#f-blur4)"/>`,
  };

  function sauce(id) {
    return `<g filter="url(#f-grain-strong)">${SAUCE_ART[id]()}</g>`;
  }

  return { installSprite, dough, sauce };
})();
