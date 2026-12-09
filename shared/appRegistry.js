/**
* Unified App & Game Launcher Registry ("Layer of Thought")
*
* Single source of truth for resolving app/game IDs, entry URLs, engine types,
* desktop window dimensions, mobile orientation gates, and control adapters
* across index.html, arcade.html, and terminal.html.
*/
    (function (global) {
        'use strict';

        var REGISTRY = {
            // ── GAMES ──
            quake: {
                id: 'quake',
                category: 'game',
                title: 'LibreQuake v0.1 // Open Source 3D Engine',
                arcadeTitle: 'QUAKE 3D (1996) // WEBQUAKE',
                terminalTitle: 'QUAKE (1996) // WebQuake HTML5 Engine',
                terminalMsg: 'Launching official 1996 WebQuake engine (WASD movement enabled)...',
                url: 'apps/quake/index.html',
                engine: 'webquake',
                width: '680px',
                height: '520px',
                mobileOrientation: 'landscape',
                mobileShell: 'handheld',
                mobileControls: 'native-hud',
                requiresOverlay: true,
                aliases: ['librequake', 'webquake']
            },
            doom: {
                id: 'doom',
                category: 'game',
                title: 'MS-DOS Prompt (DOOM)',
                arcadeTitle: 'DOOM (1993) // DOS ENGINE',
                terminalTitle: 'DOOM (1993) // js-dos Engine',
                terminalMsg: 'Launching DOOM classic DOS shareware...',
                url: 'apps/doom/index.html',
                engine: 'jsdos',
                width: '660px',
                height: '460px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'retro-dpad',
                requiresOverlay: false,
                aliases: ['freedoom']
            },
            wolf3d: {
                id: 'wolf3d',
                category: 'game',
                title: 'MS-DOS Prompt (Wolf3D)',
                arcadeTitle: 'WOLFENSTEIN 3D // RAYCASTER',
                terminalTitle: 'Wolfenstein 3D // ECWolf HTML5',
                terminalMsg: 'Launching Wolfenstein 3D classic raycasting engine...',
                url: 'apps/wolf3d/index.html',
                engine: 'jsdos',
                width: '660px',
                height: '460px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'retro-dpad',
                requiresOverlay: false,
                aliases: ['wolfenstein', 'ecwolf']
            },
            mahjong: {
                id: 'mahjong',
                category: 'game',
                title: 'Mahjong Solitaire',
                url: 'games_Dev/mah-main/dist/index.html',
                engine: 'html5',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'native-touch',
                requiresOverlay: false,
                aliases: ['mah-main']
            },
            '2048': {
                id: '2048',
                category: 'game',
                title: '2048',
                url: 'games_Dev/2048-master/index.html',
                engine: 'html5',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'native-touch',
                requiresOverlay: false,
                aliases: ['2048-master']
            },
            'penny-farthing': {
                id: 'penny-farthing',
                category: 'game',
                title: 'Penny Farthing',
                url: 'games_Dev/penny-farthing-main/index.html',
                engine: 'html5',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'native-touch',
                requiresOverlay: false,
                aliases: ['penny']
            },
            minesweeper: {
                id: 'minesweeper',
                category: 'game',
                title: 'Minesweeper',
                url: 'games_Dev/minesweeper/index.html?v=2',
                engine: 'html5',
                width: '210px',
                height: '280px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'native-touch',
                requiresOverlay: false,
                aliases: []
            },

            // ── UTILITY APPS ──
            notepad: {
                id: 'notepad',
                category: 'app',
                title: 'Notepad',
                url: 'apps/notepad/index.html',
                engine: 'app',
                width: '600px',
                height: '450px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'none',
                requiresOverlay: false,
                aliases: []
            },
            paint: {
                id: 'paint',
                category: 'app',
                title: 'Paint',
                url: 'apps/paint/index.html',
                engine: 'app',
                width: '700px',
                height: '500px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'none',
                requiresOverlay: false,
                aliases: []
            },
            terminal: {
                id: 'terminal',
                category: 'app',
                title: 'Terminal (Linux Bash Shell)',
                url: 'theme/terminal.html',
                engine: 'app',
                width: '820px',
                height: '560px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'none',
                requiresOverlay: false,
                aliases: ['bash', 'shell']
            },
            winamp: {
                id: 'winamp',
                category: 'app',
                title: 'Winamp',
                url: 'apps/winamp/index.html',
                engine: 'app',
                width: '290px',
                height: '375px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'none',
                requiresOverlay: false,
                aliases: []
            },
            monitor: {
                id: 'monitor',
                category: 'app',
                title: 'System Monitor',
                url: 'apps/monitor/index.html',
                engine: 'app',
                width: '450px',
                height: '350px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'none',
                requiresOverlay: false,
                aliases: ['system-monitor']
            },
            guestbook: {
                id: 'guestbook',
                category: 'app',
                title: 'Guest Book',
                url: 'apps/guestbook/index.html',
                engine: 'app',
                width: '500px',
                height: '450px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'none',
                requiresOverlay: false,
                aliases: []
            },
            newspaper: {
                id: 'newspaper',
                category: 'app',
                title: 'Daily Commit',
                url: 'newspaper.html',
                engine: 'app',
                width: '920px',
                height: '620px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'none',
                requiresOverlay: false,
                aliases: ['daily', 'news', 'daily-khanna']
            },
            games: {
                id: 'games',
                category: 'game',
                title: 'Games Pack',
                url: 'apps/games/index.html',
                engine: 'app',
                width: '560px',
                height: '440px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'native-touch',
                requiresOverlay: false,
                aliases: ['games-pack', 'board-games']
            },
            chess: {
                id: 'chess',
                category: 'game',
                title: 'Chess',
                url: 'apps/games/chess.html',
                engine: 'html5',
                width: '540px',
                height: '580px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'native-touch',
                requiresOverlay: false,
                aliases: []
            },
            checkers: {
                id: 'checkers',
                category: 'game',
                title: 'Checkers',
                url: 'apps/games/checkers.html',
                engine: 'html5',
                width: '520px',
                height: '560px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'native-touch',
                requiresOverlay: false,
                aliases: ['draughts']
            },
            solitaire: {
                id: 'solitaire',
                category: 'game',
                title: 'Klondike Solitaire',
                url: 'apps/games/solitaire.html',
                engine: 'html5',
                width: '720px',
                height: '540px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'native-touch',
                requiresOverlay: false,
                aliases: ['klondike']
            },
            connect4: {
                id: 'connect4',
                category: 'game',
                title: 'Connect Four',
                url: 'apps/games/connect4.html',
                engine: 'html5',
                width: '500px',
                height: '520px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'native-touch',
                requiresOverlay: false,
                aliases: ['connect-four']
            },
            sudoku: {
                id: 'sudoku',
                category: 'game',
                title: 'Sudoku',
                url: 'apps/games/sudoku.html',
                engine: 'html5',
                width: '500px',
                height: '560px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'native-touch',
                requiresOverlay: false,
                aliases: []
            },
            'os-museum': {
                id: 'os-museum',
                category: 'app',
                title: 'OS History Museum',
                url: 'apps/os-museum/index.html',
                engine: 'app',
                width: '780px',
                height: '560px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'none',
                requiresOverlay: false,
                aliases: ['museum', 'os-history']
            },
            'music-studio': {
                id: 'music-studio',
                category: 'app',
                title: 'SPARSH OS Music Studio',
                url: 'apps/music-studio/index.html',
                engine: 'app',
                width: '860px',
                height: '580px',
                mobileOrientation: 'any',
                mobileShell: 'retro-fullscreen',
                mobileControls: 'none',
                requiresOverlay: false,
                aliases: ['daw', 'tracker', 'synth', 'chiptune', 'music']
            },
            'creative-studio': {
                id: 'creative-studio',
                title: 'SPARSH OS Creative Studio',
                url: 'apps/creative-studio/index.html',
                icon: 'icons/creative-studio.svg',
                width: '920px',
                height: '620px',
                resizable: true,
                mobileShell: 'retro-fullscreen',
                mobileControls: 'none',
                requiresOverlay: false,
                aliases: ['paint-pro', 'pixel', 'aseprite', 'draw']
            }
        };

        function isMobile() {
            var ua = (global.navigator && global.navigator.userAgent) || '';
            if (/Mobi|Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
                return true;
            }
            var hasCoarse = typeof global.matchMedia === 'function' && global.matchMedia('(pointer: coarse)').matches;
            var hasFine = typeof global.matchMedia === 'function' && global.matchMedia('(any-pointer: fine)').matches;
            return hasCoarse && !hasFine;
        }

        function isPortrait() {
            return global.innerHeight > global.innerWidth;
        }

        function resolve(idOrTitle, url) {
            if (!idOrTitle && !url) return null;
            var key = String(idOrTitle || '').trim().toLowerCase();
            if (REGISTRY[key]) return REGISTRY[key];

            var haystack = (String(idOrTitle || '') + ' ' + String(url || '')).toLowerCase();
            var ids = Object.keys(REGISTRY);
            for (var i = 0; i < ids.length; i++) {
                var entry = REGISTRY[ids[i]];
                if (haystack.indexOf(entry.id) !== -1 || haystack.indexOf(entry.url.toLowerCase()) !== -1) {
                    return entry;
                }
                if (entry.aliases) {
                    for (var j = 0; j < entry.aliases.length; j++) {
                        if (haystack.indexOf(entry.aliases[j]) !== -1) {
                            return entry;
                        }
                    }
                }
            }
            return null;
        }

        function requiresLandscapeGate(entry) {
            if (!entry) return false;
            if (!isMobile() || !isPortrait()) return false;
            if (entry.mobileOrientation === 'landscape') return true;
            if (Array.isArray(global.LANDSCAPE_REQUIRED_GAMES)) {
                var slug = (entry.id + ' ' + entry.title + ' ' + entry.url).toLowerCase();
                return global.LANDSCAPE_REQUIRED_GAMES.some(function (g) {
                    return slug.indexOf(String(g).toLowerCase()) !== -1;
                });
            }
            return false;
        }

        function list(category) {
            return Object.keys(REGISTRY)
                .map(function (k) { return REGISTRY[k]; })
                .filter(function (entry) { return !category || entry.category === category; });
        }

        global.AppRegistry = {
            apps: REGISTRY,
            resolve: resolve,
            list: list,
            isMobile: isMobile,
            isPortrait: isPortrait,
            requiresLandscapeGate: requiresLandscapeGate
        };
    })(typeof window !== 'undefined' ? window : globalThis);
