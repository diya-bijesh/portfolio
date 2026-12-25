# Agathian Balasubramanian: portfolio

A portfolio that plays like a football game. The ball bounces onto a black screen, writes the name, then falls onto the centre spot of a floodlit pitch seen from the top. Every player is a section, and the goal is About me: click it and the striker scores. The stadium scoreboard starts at 0-0 and goes up with every goal. Click one and the ball is passed to them while the camera swings down to a close-up beside the details panel.

There is nothing to install or build. Open `index.html`, or serve the folder with any static host (GitHub Pages works as is).

- `js/content.js`: sections, panel text, player positions and looks. Start here.
- `js/details.js`: all the text in the panels: work, projects, skills, education, about me. Edit this one.
- `js/menu.js`: the menus that show it.
- `js/main.js`: the intro, the pass, the camera moves.
- `js/players.js`: the anime characters: shading, outlines, poses, running. Also the ball.
- `js/squad-data.js`: the character models. Built from the VRoid sample characters by pixiv (CC0), re-dressed as footballers.
- `js/stadium.js`: pitch, stands, crowd, light.
- `vendor/three.min.js`: three.js r159 (MIT). `fonts/`: Saira and Saira Stencil One (SIL OFL, with Jersey 15).
