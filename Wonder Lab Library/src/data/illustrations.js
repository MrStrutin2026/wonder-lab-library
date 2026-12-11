// Warm tactile makerspace SVG illustrations for all 36 Wonder Lab starter items
// Shared visual language: viewBox="0 0 120 120", warm ink outlines (#2B241E),
// paper-craft fills, soft drop shadow ellipse for grounded studio feel.

const INK = '#2B241E';

function wrapSvg(body, bgTint = '#F6EFE2') {
  return `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="60" cy="60" r="52" fill="${bgTint}"/>
    <ellipse cx="60" cy="99" rx="31" ry="6" fill="#2B241E" opacity="0.09"/>
    ${body}
  </svg>`;
}

export const ITEM_ILLUSTRATIONS = {
  // ===================== MATERIALS =====================
  'cardboard-tubes': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <rect x="27" y="34" width="28" height="58" rx="6" fill="#D5A36E"/>
      <ellipse cx="41" cy="36" rx="14" ry="6" fill="#E8C396"/>
      <ellipse cx="41" cy="36" rx="8" ry="3.2" fill="#8C5F34"/>
      <path d="M27 52 L55 44 M27 72 L55 64" stroke="#B6804B" stroke-width="2"/>
      <rect x="58" y="46" width="32" height="46" rx="6" fill="#C6915B"/>
      <ellipse cx="74" cy="48" rx="16" ry="6.5" fill="#E5BA88"/>
      <ellipse cx="74" cy="48" rx="9.5" ry="3.6" fill="#8C5F34"/>
      <path d="M58 67 L90 59" stroke="#A67241" stroke-width="2"/>
    </g>
  `, '#F5ECDC'),

  'corrugated-cardboard': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <rect x="24" y="30" width="60" height="50" rx="5" fill="#D9A874" transform="rotate(-7 54 55)"/>
      <rect x="34" y="38" width="60" height="50" rx="5" fill="#E6BC8A"/>
      <path d="M38 82 Q44 76 50 82 T62 82 T74 82 T86 82" stroke="#9C6B3B" stroke-width="2.2" fill="none"/>
      <path d="M44 50 H84 M44 60 H74 M44 70 H80" stroke="#C7925B" stroke-width="2"/>
    </g>
  `, '#F5ECDC'),

  'popsicle-sticks': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <rect x="49" y="20" width="16" height="76" rx="8" fill="#F2D19B" transform="rotate(-24 57 58)"/>
      <rect x="52" y="22" width="16" height="76" rx="8" fill="#E9BE7E" transform="rotate(14 60 60)"/>
      <rect x="36" y="48" width="64" height="16" rx="8" fill="#F7DCAA" transform="rotate(-5 68 56)"/>
      <path d="M46 56 H86" stroke="#D5A664" stroke-width="2"/>
    </g>
  `, '#F7F0E0'),

  'pipe-cleaners': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M26 84 C32 60, 48 60, 46 42 C44 26, 62 24, 62 42 C62 60, 44 68, 52 84" stroke="#E85D4A" stroke-width="9" fill="none"/>
      <path d="M26 84 C32 60, 48 60, 46 42 C44 26, 62 24, 62 42 C62 60, 44 68, 52 84" stroke="#FF8A7A" stroke-width="3" stroke-dasharray="2 5" fill="none"/>
      <path d="M58 86 C64 62, 76 54, 74 36 C72 22, 92 24, 88 46 C84 68, 94 74, 90 88" stroke="#1E96A8" stroke-width="9" fill="none"/>
      <path d="M58 86 C64 62, 76 54, 74 36 C72 22, 92 24, 88 46 C84 68, 94 74, 90 88" stroke="#7AD3E0" stroke-width="3" stroke-dasharray="2 5" fill="none"/>
      <path d="M30 50 C48 40, 74 72, 94 54" stroke="#F5B700" stroke-width="8.5" fill="none"/>
      <path d="M30 50 C48 40, 74 72, 94 54" stroke="#FFE07A" stroke-width="3" stroke-dasharray="2 5" fill="none"/>
    </g>
  `, '#FFF3E0'),

  'paper-straws': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <g transform="rotate(-18 46 60)">
        <rect x="38" y="20" width="12" height="76" rx="4" fill="#FFFDF9"/>
        <path d="M38 30 L50 36 M38 44 L50 50 M38 58 L50 64 M38 72 L50 78 M38 86 L50 92" stroke="#E85D4A" stroke-width="4.5"/>
        <rect x="38" y="20" width="12" height="76" rx="4" fill="none"/>
      </g>
      <g transform="rotate(8 64 58)">
        <rect x="57" y="20" width="12" height="76" rx="4" fill="#FFFDF9"/>
        <path d="M57 30 L69 36 M57 44 L69 50 M57 58 L69 64 M57 72 L69 78 M57 86 L69 92" stroke="#1E96A8" stroke-width="4.5"/>
        <rect x="57" y="20" width="12" height="76" rx="4" fill="none"/>
      </g>
      <g transform="rotate(24 80 62)">
        <rect x="74" y="24" width="12" height="72" rx="4" fill="#FFFDF9"/>
        <path d="M74 34 L86 40 M74 48 L86 54 M74 62 L86 68 M74 76 L86 82" stroke="#3FA36C" stroke-width="4.5"/>
        <rect x="74" y="24" width="12" height="72" rx="4" fill="none"/>
      </g>
    </g>
  `, '#EDF7F9'),

  'pom-poms': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="43" cy="52" r="20" fill="#E85D4A"/>
      <circle cx="43" cy="52" r="23" stroke="#E85D4A" stroke-width="3" stroke-dasharray="3 5" fill="none"/>
      <circle cx="76" cy="48" r="18" fill="#F5B700"/>
      <circle cx="76" cy="48" r="21" stroke="#F5B700" stroke-width="3" stroke-dasharray="3 5" fill="none"/>
      <circle cx="62" cy="76" r="19" fill="#1E96A8"/>
      <circle cx="62" cy="76" r="22" stroke="#1E96A8" stroke-width="3" stroke-dasharray="3 5" fill="none"/>
      <circle cx="38" cy="46" r="3" fill="#FFF" opacity="0.5" stroke="none"/>
      <circle cx="71" cy="42" r="3" fill="#FFF" opacity="0.55" stroke="none"/>
      <circle cx="56" cy="70" r="3" fill="#FFF" opacity="0.45" stroke="none"/>
    </g>
  `, '#FFF1EE'),

  'bottle-caps': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="44" cy="48" r="19" fill="#1E96A8"/>
      <circle cx="44" cy="48" r="13" fill="#32B2C5"/>
      <circle cx="77" cy="54" r="18" fill="#E85D4A"/>
      <circle cx="77" cy="54" r="12" fill="#F27A6A"/>
      <circle cx="56" cy="77" r="17" fill="#F5B700"/>
      <circle cx="56" cy="77" r="11" fill="#FFD042"/>
      <path d="M44 29 V33 M44 63 V67 M25 48 H29 M59 48 H63" stroke="${INK}" stroke-width="2"/>
    </g>
  `, '#FEF4DC'),

  'foam-sheets': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <rect x="24" y="28" width="52" height="58" rx="6" fill="#3FA36C" transform="rotate(-10 50 57)"/>
      <rect x="34" y="31" width="52" height="58" rx="6" fill="#F5B700" transform="rotate(2 60 60)"/>
      <rect x="44" y="36" width="52" height="56" rx="6" fill="#E85D4A" transform="rotate(9 70 64)"/>
      <path d="M62 54 L66 63 L76 64 L68 70 L70 80 L62 75 L54 80 L56 70 L48 64 L58 63 Z" fill="#FFFDF9"/>
    </g>
  `, '#EEF7F1'),

  'aluminum-foil': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <rect x="24" y="42" width="60" height="30" rx="14" fill="#D5DCE0"/>
      <ellipse cx="32" cy="57" rx="8" ry="15" fill="#A9B5BC"/>
      <ellipse cx="32" cy="57" rx="3.5" ry="7" fill="#637078"/>
      <path d="M42 72 L94 86 L96 52 L54 44" fill="#E8EEF2"/>
      <path d="M62 56 L72 68 M76 55 L86 72 M56 66 L64 74" stroke="#FFFFFF" stroke-width="3"/>
    </g>
  `, '#EEF3F6'),

  'fabric-scraps': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M24 38 L76 30 L84 74 L30 84 Z" fill="#E85D4A"/>
      <circle cx="42" cy="50" r="4" fill="#FFF3D6" stroke="none"/>
      <circle cx="62" cy="46" r="4" fill="#FFF3D6" stroke="none"/>
      <circle cx="48" cy="68" r="4" fill="#FFF3D6" stroke="none"/>
      <circle cx="68" cy="64" r="4" fill="#FFF3D6" stroke="none"/>
      <path d="M46 46 L94 42 L90 88 L42 84 Z" fill="#1E96A8"/>
      <path d="M52 56 H86 M50 68 H86 M48 79 H84" stroke="#FFFDF9" stroke-width="2.5" stroke-dasharray="6 5"/>
    </g>
  `, '#FEF2EE'),

  'yarn-balls': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M74 84 C88 86, 98 78, 102 88" stroke="#E85D4A" stroke-width="4" fill="none"/>
      <circle cx="58" cy="58" r="30" fill="#E85D4A"/>
      <path d="M35 42 C50 38, 68 46, 82 64" fill="none"/>
      <path d="M30 56 C48 48, 66 58, 78 78" fill="none"/>
      <path d="M46 30 C44 48, 52 68, 66 86" fill="none"/>
      <path d="M64 29 C58 46, 62 66, 74 82" fill="none"/>
      <path d="M36 74 C52 68, 70 52, 82 40" fill="none"/>
    </g>
  `, '#FDEEEB'),

  'paper-cups': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M30 38 H66 L60 84 H36 Z" fill="#FFFDF9"/>
      <ellipse cx="48" cy="38" rx="18" ry="5" fill="#F2E8D5"/>
      <path d="M33 56 H63" stroke="#1E96A8" stroke-width="5"/>
      <path d="M56 46 H92 L86 90 H62 Z" fill="#F5B700"/>
      <ellipse cx="74" cy="46" rx="18" ry="5" fill="#FFE080"/>
      <path d="M59 64 H89" stroke="#FFFDF9" stroke-width="4"/>
    </g>
  `, '#FAF2DF'),

  'egg-cartons': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 52 L34 38 H86 L98 52 L92 84 H28 Z" fill="#C9B79C"/>
      <ellipse cx="42" cy="58" rx="9" ry="7" fill="#A69378"/>
      <ellipse cx="60" cy="58" rx="9" ry="7" fill="#A69378"/>
      <ellipse cx="78" cy="58" rx="9" ry="7" fill="#A69378"/>
      <ellipse cx="44" cy="73" rx="9" ry="6" fill="#A69378"/>
      <ellipse cx="62" cy="73" rx="9" ry="6" fill="#A69378"/>
      <ellipse cx="80" cy="73" rx="9" ry="6" fill="#A69378"/>
      <path d="M22 52 H98" stroke="${INK}"/>
    </g>
  `, '#F3ECE0'),

  'wooden-wheels': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="46" cy="56" r="24" fill="#DFAF73"/>
      <circle cx="46" cy="56" r="16" fill="#ECC592"/>
      <circle cx="46" cy="56" r="6" fill="#7D542B"/>
      <circle cx="78" cy="72" r="20" fill="#CFA064"/>
      <circle cx="78" cy="72" r="13" fill="#E6BD86"/>
      <circle cx="78" cy="72" r="5" fill="#7D542B"/>
    </g>
  `, '#F8EFE0'),

  // ===================== TOOLS =====================
  'safety-scissors': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M54 58 L90 30 C94 34, 92 42, 86 46 L58 64 Z" fill="#CFD8DC"/>
      <path d="M54 62 L90 88 C94 84, 92 76, 86 72 L58 56 Z" fill="#B8C4CA"/>
      <circle cx="58" cy="60" r="4" fill="#F5B700"/>
      <circle cx="36" cy="44" r="14" stroke="#E85D4A" stroke-width="7" fill="none"/>
      <circle cx="36" cy="76" r="14" stroke="#E85D4A" stroke-width="7" fill="none"/>
      <circle cx="36" cy="44" r="14" fill="none"/>
      <circle cx="36" cy="76" r="14" fill="none"/>
    </g>
  `, '#FDEEEB'),

  'hole-punch': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M26 70 L66 56 L92 38 C98 34, 96 26, 88 28 L54 44 L24 58 Z" fill="#1E96A8"/>
      <path d="M26 70 L68 68 L94 82 C98 84, 94 92, 86 90 L52 76 L26 78 Z" fill="#32B2C5"/>
      <circle cx="38" cy="66" r="4.5" fill="#F5B700"/>
      <circle cx="88" cy="60" r="4" fill="#FFFDF9"/>
      <circle cx="78" cy="66" r="3" fill="#F5B700"/>
    </g>
  `, '#EAF6F8'),

  'wooden-ruler': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <g transform="rotate(-32 60 60)">
        <rect x="18" y="48" width="84" height="24" rx="4" fill="#F5C663"/>
        <path d="M30 48 V58 M38 48 V54 M46 48 V58 M54 48 V54 M62 48 V58 M70 48 V54 M78 48 V58 M86 48 V54 M94 48 V58"/>
      </g>
    </g>
  `, '#FDF5E2'),

  'markers-pencils': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <g transform="rotate(-14 44 60)">
        <rect x="36" y="34" width="14" height="52" rx="3" fill="#F5B700"/>
        <path d="M36 34 L43 20 L50 34 Z" fill="#F3D6B3"/>
        <path d="M40.5 25 L43 20 L45.5 25 Z" fill="${INK}"/>
        <rect x="36" y="80" width="14" height="10" rx="2" fill="#E85D4A"/>
      </g>
      <g transform="rotate(10 74 60)">
        <rect x="65" y="36" width="16" height="52" rx="4" fill="#1E96A8"/>
        <rect x="67" y="24" width="12" height="12" rx="3" fill="#167280"/>
        <rect x="65" y="50" width="16" height="18" fill="#FFFDF9"/>
      </g>
    </g>
  `, '#EFF7F8'),

  'kid-stapler': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <rect x="24" y="72" width="72" height="12" rx="5" fill="#4A555C"/>
      <path d="M26 70 L84 44 C92 40, 98 48, 94 56 L34 74 Z" fill="#E85D4A"/>
      <path d="M36 72 H72" stroke="#D5DCE0" stroke-width="4"/>
    </g>
  `, '#FDEEEB'),

  'hot-glue-gun': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <rect x="20" y="42" width="20" height="10" rx="4" fill="#E3EEF2"/>
      <path d="M36 38 H84 C88 38, 90 42, 90 46 V54 C90 58, 86 60, 82 60 H64 L54 88 H38 L46 60 H36 Z" fill="#1E96A8"/>
      <path d="M88 45 L100 49 L88 53 Z" fill="#CFD8DC"/>
      <path d="M58 60 L64 72 H55" fill="#F5B700"/>
      <circle cx="101" cy="58" r="3.5" fill="#F5B700"/>
    </g>
  `, '#FCECE8'),

  'cardboard-saw': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <g transform="rotate(-24 60 60)">
        <path d="M46 52 H96 L92 66 L86 60 L80 66 L74 60 L68 66 L62 60 L56 66 L46 62 Z" fill="#CFD8DC"/>
        <rect x="20" y="46" width="28" height="22" rx="8" fill="#E85D4A"/>
        <circle cx="30" cy="57" r="4" fill="#FFFDF9"/>
      </g>
    </g>
  `, '#FCECE8'),

  'wire-cutters': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M54 54 L66 26 L74 30 L64 56 Z" fill="#B8C4CA"/>
      <path d="M62 56 L50 28 L42 32 L54 58 Z" fill="#CFD8DC"/>
      <path d="M52 56 C38 66, 34 80, 38 92 C44 92, 48 80, 56 64" fill="#F5B700"/>
      <path d="M64 56 C78 66, 82 80, 78 92 C72 92, 68 80, 60 64" fill="#F5B700"/>
      <circle cx="58" cy="56" r="4" fill="#4A555C"/>
    </g>
  `, '#FDF5E2'),

  'craft-tweezers': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M32 30 C44 46, 62 64, 88 86" stroke="#3FA36C" stroke-width="7" fill="none"/>
      <path d="M32 30 C48 40, 70 54, 94 74" stroke="#3FA36C" stroke-width="7" fill="none"/>
      <path d="M32 30 C44 46, 62 64, 88 86" fill="none"/>
      <path d="M32 30 C48 40, 70 54, 94 74" fill="none"/>
      <circle cx="88" cy="80" r="6" fill="#E85D4A"/>
    </g>
  `, '#ECF7F0'),

  'paintbrushes': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <g transform="rotate(-34 60 60)">
        <rect x="20" y="54" width="52" height="12" rx="6" fill="#E85D4A"/>
        <rect x="70" y="53" width="12" height="14" rx="2" fill="#CFD8DC"/>
        <path d="M82 53 C94 52, 102 58, 100 62 C98 66, 90 68, 82 67 Z" fill="#1E96A8"/>
      </g>
    </g>
  `, '#EAF6F8'),

  // ===================== CONNECTORS =====================
  'masking-tape': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="56" cy="58" r="28" fill="#F2DFB4"/>
      <circle cx="56" cy="58" r="14" fill="#E8C88A"/>
      <circle cx="56" cy="58" r="10" fill="#FAF5EB"/>
      <path d="M56 86 H94 L90 74 H66" fill="#F7E8C6"/>
    </g>
  `, '#FBF4E4'),

  'clear-tape': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M32 76 C24 54, 38 30, 62 32 C76 34, 84 44, 86 58 L98 60 L96 82 H32 Z" fill="#1E96A8"/>
      <circle cx="56" cy="56" r="14" fill="#FFFDF9"/>
      <circle cx="56" cy="56" r="7" fill="#DDF1F4"/>
      <path d="M78 58 L96 58 L94 65 L78 65 Z" fill="#CFD8DC"/>
    </g>
  `, '#EAF6F8'),

  'glue-stick': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <rect x="44" y="42" width="32" height="48" rx="6" fill="#FFFDF9"/>
      <rect x="44" y="54" width="32" height="20" fill="#3FA36C"/>
      <rect x="44" y="82" width="32" height="10" rx="3" fill="#F5B700"/>
      <rect x="49" y="28" width="22" height="14" rx="4" fill="#D5B8F2"/>
    </g>
  `, '#EDF7F1'),

  'liquid-glue': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M40 48 C40 42, 46 38, 60 38 C74 38, 80 42, 80 48 V86 C80 90, 76 92, 72 92 H48 C44 92, 40 90, 40 86 Z" fill="#FFFDF9"/>
      <rect x="46" y="56" width="28" height="22" rx="4" fill="#F5B700"/>
      <path d="M52 38 L56 22 H64 L68 38 Z" fill="#E85D4A"/>
      <circle cx="60" cy="67" r="4" fill="#FFFDF9"/>
    </g>
  `, '#FDF5E2'),

  'paper-clips': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <g transform="rotate(-18 46 58)">
        <path d="M36 74 V42 C36 33, 50 33, 50 42 V72 C50 78, 41 78, 41 72 V46" stroke="#1E96A8" stroke-width="5.5" fill="none"/>
      </g>
      <g transform="rotate(14 74 62)">
        <path d="M64 78 V46 C64 37, 78 37, 78 46 V76 C78 82, 69 82, 69 76 V50" stroke="#E85D4A" stroke-width="5.5" fill="none"/>
      </g>
    </g>
  `, '#EEF7F8'),

  'brass-brads': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="46" cy="40" r="11" fill="#F5B700"/>
      <path d="M43 51 L38 82 M49 51 L54 82" stroke="#D99B00" stroke-width="4.5"/>
      <circle cx="76" cy="46" r="11" fill="#F5B700"/>
      <path d="M73 57 L68 86 M79 57 L84 86" stroke="#D99B00" stroke-width="4.5"/>
      <circle cx="43" cy="37" r="2.5" fill="#FFF8DC" stroke="none"/>
      <circle cx="73" cy="43" r="2.5" fill="#FFF8DC" stroke="none"/>
    </g>
  `, '#FDF5E0'),

  'rubber-bands': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="52" cy="54" rx="24" ry="12" transform="rotate(-22 52 54)" stroke="#E85D4A" stroke-width="6" fill="none"/>
      <ellipse cx="66" cy="64" rx="24" ry="12" transform="rotate(18 66 64)" stroke="#F5B700" stroke-width="6" fill="none"/>
      <ellipse cx="58" cy="74" rx="22" ry="10" transform="rotate(-6 58 74)" stroke="#3FA36C" stroke-width="6" fill="none"/>
    </g>
  `, '#FAF2E4'),

  'clothespins': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <g transform="rotate(-22 60 60)">
        <rect x="24" y="47" width="72" height="10" rx="3" fill="#E8C28B"/>
        <rect x="24" y="61" width="72" height="10" rx="3" fill="#D9AB6E"/>
        <circle cx="58" cy="59" r="6" fill="#B8C4CA"/>
      </g>
    </g>
  `, '#F7EFE0'),

  'binder-clips': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M48 54 C42 32, 54 22, 60 28 C66 22, 78 32, 72 54" stroke="#8C99A0" stroke-width="3.5" fill="none"/>
      <path d="M36 86 L46 52 H74 L84 86 Z" fill="#2B241E"/>
      <path d="M40 82 H80" stroke="#F5B700" stroke-width="4"/>
    </g>
  `, '#F1EFEA'),

  'string-twine': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <rect x="42" y="34" width="36" height="52" rx="10" fill="#CFA16A"/>
      <path d="M42 46 H78 M42 56 H78 M42 66 H78 M42 76 H78" stroke="#A67641" stroke-width="2.5"/>
      <ellipse cx="60" cy="34" rx="18" ry="5" fill="#E6C395"/>
      <ellipse cx="60" cy="34" rx="6" ry="2.2" fill="#8C5F34"/>
      <path d="M78 70 C92 70, 96 86, 84 90" stroke="#B6834B" stroke-width="3.5" fill="none"/>
    </g>
  `, '#F7EFE2'),

  'velcro-dots': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="45" cy="48" r="18" fill="#FFFDF9"/>
      <circle cx="45" cy="48" r="12" stroke="#B8C4CA" stroke-dasharray="2 4" stroke-width="3" fill="none"/>
      <circle cx="76" cy="68" r="18" fill="#E8EEF2"/>
      <circle cx="76" cy="68" r="11" stroke="#7A8A94" stroke-dasharray="1 4" stroke-width="3.5" fill="none"/>
      <path d="M60 40 L68 48 M64 36 L72 44" stroke="#F5B700" stroke-width="3"/>
    </g>
  `, '#F4F3EE'),

  'washi-tape': wrapSvg(`
    <g stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="52" cy="58" r="26" fill="#E85D4A"/>
      <circle cx="52" cy="58" r="12" fill="#FAF5EB"/>
      <circle cx="42" cy="42" r="3" fill="#FFFDF9" stroke="none"/>
      <circle cx="64" cy="44" r="3" fill="#FFFDF9" stroke="none"/>
      <circle cx="38" cy="64" r="3" fill="#FFFDF9" stroke="none"/>
      <path d="M52 84 H94 L90 78 L94 72 H64" fill="#F5B700"/>
      <path d="M66 78 H86" stroke="#FFFDF9" stroke-width="3" stroke-dasharray="4 4"/>
    </g>
  `, '#FDEEEB'),
};

const CATEGORY_FALLBACK = {
  Materials: ITEM_ILLUSTRATIONS['corrugated-cardboard'],
  Tools: ITEM_ILLUSTRATIONS['safety-scissors'],
  Connectors: ITEM_ILLUSTRATIONS['masking-tape'],
};

export function getItemIllustrationSvg(item) {
  if (item.illustrationKey && ITEM_ILLUSTRATIONS[item.illustrationKey]) {
    return ITEM_ILLUSTRATIONS[item.illustrationKey];
  }
  return CATEGORY_FALLBACK[item.category] || ITEM_ILLUSTRATIONS['cardboard-tubes'];
}

export const UI_ICONS = {
  speaker: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.8a9 9 0 0 1 0 12.4"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>`,
  basket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10h14l-1.5 9a2 2 0 0 1-2 1.7H8.5a2 2 0 0 1-2-1.7L5 10Z"/><path d="M9 10 11.5 4.5"/><path d="M15 10 12.5 4.5"/><path d="M10 14.5v2"/><path d="M14 14.5v2"/></svg>`,
  printer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>`,
  reset: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.66 0-1.25.4-1.51 1Z"/></svg>`,
  star: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.8 5.7 6.3.9-4.5 4.4 1.1 6.2L12 16.7l-5.7 3 1.1-6.2-4.5-4.4 6.3-.9L12 2.5z"/></svg>`,
  sparkle: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z"/></svg>`,
  hand: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 11V6a2 2 0 0 0-4 0v3"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-5.9-2.4L3.3 16.5a2 2 0 0 1 2.9-2.7L6 14"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  minus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
  upload: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  sync: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`,
};
