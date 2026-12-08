/* ==========================================================================
   main.js - Start-up: opens the menu, sizes the canvas, resets the game and starts the loop. Must load last.
   (part of the game: all js/*.js files share one global scope and load in the
   order listed in index.html)
   ========================================================================== */
paintMenu();musicStart();
rs();reset();requestAnimationFrame(loop);
