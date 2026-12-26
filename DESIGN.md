# Design

Hang Up looks like the yellow coin telephones and painted STD/ISD/PCO booths that stood on every Indian street. The people it is for learned to use a telephone on one, and it makes hanging up something you can see.

## Colour

| Token | Use |
| --- | --- |
| `--wall` red | The painted booth wall: home, an incoming call, the hang-up button, "they got you" |
| `--board` yellow | The telephone, every main button, the real-help board, the marker pen |
| `--line` blue | A live call. Also "it was genuine" |
| `--safe` green | "You got out" and good moves only |
| `--ink` | Lettering on yellow, and the handset |

A caller's colour never hints at whether they are genuine. That is only shown after the call.

## Type

- Signs and headings: Anek Latin and Anek Devanagari, wide and heavy, so both languages look painted by the same hand.
- Reading: Atkinson Hyperlegible Next and Noto Sans Devanagari, 18px and up.

## Motion

Motion explains the telephone or follows the hand. Nothing else moves.

- **Ringing:** two rings and a rest.
- **Answer:** the handset leaves its hook. **Hang up:** it drops back before the result appears. Both are springs (Motion).
- **The story on the home page:** scrolling moves the handset directly, forwards and backwards. It is pinned only when every line fits on the screen.
- **Scroll effects:** calls settle, the card is pinned up, the marker crosses out each trick. These use CSS scroll timelines. Without support, everything is simply in place.
- **Help pages do not animate on scroll.** Someone reading them may be in trouble.
- With reduced motion, the ringing, springs, pinning and scroll effects are all off.

## Rules

- Targets are at least 44px, and main buttons at least 60px.
- Text contrast is at least 4.5:1 in light and dark.
- Layouts hold at 320px wide with the text doubled.
- Dark colours on dark backgrounds use white with alpha, because Samsung Internet's forced dark mode darkens mid-tone hex colours.
