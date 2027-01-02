# The Chandlers

They make candles by day. By night they put them out.

A single-player story game in the browser: a medieval city called Vellamar to walk, climb, sneak and fight through. You are Corin Vale, a lamplighter's son with plans to be somewhere else.

**Play it: https://redbpm.github.io/the-chandlers/**

It needs a computer with a mouse and keyboard, or a controller. A decent graphics card helps. There is nothing to install, and your progress is saved in your own browser.

**The climbing yard: https://redbpm.github.io/the-chandlers/yard/** has one of every kind of building close together, with slow motion, freeze and look round, and a key that shows what can be held.

**The combat yard: https://redbpm.github.io/the-chandlers/arena/** has every weapon, and men in cloth, leather, chainmail and plate to use them on.

## Controls

| Key | What it does |
| --- | --- |
| W A S D | Move. You walk by default |
| Shift | Tap to jog. Hold to run, leap and climb |
| Space | Jump. In a fight, step aside, or twice to roll |
| Left click | Cut. Hold for a heavy one |
| Right click | Hold to block. Tap as the blade flashes to parry |
| E | Talk, use, climb through a window, put out a light |
| G | Take hold of a man. Then hit him, throw him, take his weapon, or hide behind him |
| R | Kick |
| C | Crouch |
| Tab | Look at the next man in a fight |
| M, J, Esc | Map, journal, menu |

Every key can be changed in the menu.

## Version

v10.0 - Stone and Steel: walls are real stone, and the stones are what you climb. Seven weapons, each with its own way of moving, its own blows and its own sounds. Armour matters. You can get hold of a man, and Hob teaches all of it one thing at a time.

## How it is made

Plain JavaScript and [three.js](https://threejs.org), with no build step. The city is built by the code when the page opens.

- `index.html` is the page.
- `js/` is the game.
- `data/` is the voices, music, sounds and movements.
- `vendor/` is three.js.

To run it yourself, serve the folder with any web server, for example `python3 -m http.server`, and open the address it gives you.

Sounds, voices, music and movements are credited in [CREDITS.md](CREDITS.md). Some of the sounds carry their own licences, which are listed there.
