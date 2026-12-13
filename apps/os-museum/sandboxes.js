(function (global) {
    'use strict';

    var UNIX_FILES = {
        'notes.txt': 'unix v6 kernel notes\neverything is a file\nwritten in C at bell labs\nunix pipes compose small tools',
        'sys.log': 'INFO boot ok\nERR disk0 sector retry\nINFO tty0 login ken\nERR tape1 timeout\nINFO sync complete'
    };

    function runUnixCommand(rawCmd) {
        var cmd = String(rawCmd || '').trim();
        if (!cmd) return '';
        var parts = cmd.split('|').map(function (p) { return p.trim(); });
        var out = '';

        var base = parts[0].split(/\s+/);
        var prog = base[0];
        var arg = base[1] || '';

        if (prog === 'help') {
            out = 'Available: ls, cat <file>, who, ps, uname, clear\nPipe demo: cat sys.log | grep ERR | wc -l';
        } else if (prog === 'ls') {
            out = 'notes.txt   sys.log   bin/   dev/   usr/';
        } else if (prog === 'cat') {
            out = UNIX_FILES[arg] || ('cat: ' + (arg || 'missing file') + ': No such file');
        } else if (prog === 'who') {
            out = 'ken      tty0   Oct 14 09:12\ndmr      tty1   Oct 14 09:14';
        } else if (prog === 'ps') {
            out = '  PID TTY   TIME CMD\n    1 ?     0:01 /etc/init\n   14 tty0  0:00 -sh';
        } else if (prog === 'uname') {
            out = 'Unix V6 PDP-11/45';
        } else {
            out = prog + ': command not found (try: help)';
        }

        for (var i = 1; i < parts.length; i++) {
            var seg = parts[i].split(/\s+/);
            if (seg[0] === 'grep') {
                var term = (seg[1] || '').toLowerCase();
                out = out.split('\n').filter(function (line) {
                    return line.toLowerCase().indexOf(term) !== -1;
                }).join('\n');
            } else if (seg[0] === 'wc' && seg[1] === '-l') {
                var lines = out ? out.split('\n').filter(Boolean) : [];
                out = String(lines.length);
            }
        }
        return out;
    }

    function runDosCommand(rawCmd) {
        var cmd = String(rawCmd || '').trim().toUpperCase();
        if (!cmd) return '';
        if (cmd === 'HELP') return 'Commands: DIR, VER, MEM, TREE, TYPE AUTOEXEC.BAT, CLS';
        if (cmd === 'VER') return 'MS-DOS Version 5.00';
        if (cmd === 'DIR') {
            return ' Volume in drive C is MS-DOS_5\n Directory of C:\\\n\nCOMMAND  COM     47,845  04-09-91\nAUTOEXEC BAT        128  04-09-91\nCONFIG   SYS         94  04-09-91\nDOOM         <DIR>       12-10-93\n       4 file(s)     48,067 bytes';
        }
        if (cmd === 'MEM') {
            return 'Memory Type        Total      Used       Free\n----------------  --------  --------  --------\nConventional         640K       42K      598K\nExtended (XMS)     3,072K      512K    2,560K\nLargest executable program size: 598K';
        }
        if (cmd === 'TREE') {
            return 'C:\\.\n├──DOS\n├──WINDOWS\n└──DOOM';
        }
        if (cmd === 'TYPE AUTOEXEC.BAT') {
            return '@ECHO OFF\nPROMPT $P$G\nPATH C:\\DOS;C:\\WINDOWS\nSET BLASTER=A220 I5 D1';
        }
        return 'Bad command or file name (try: HELP)';
    }

    function runLinuxCommand(rawCmd) {
        var cmd = String(rawCmd || '').trim();
        if (!cmd) return '';
        if (cmd === 'help') return 'Commands: dmesg, uname -r, cat /proc/cpuinfo, lsmod, free -m, clear';
        if (cmd === 'dmesg') {
            return '[    0.000] Linux version 2.4.18 (gcc 2.95.3)\n[    0.112] Initializing POSIX threads & VFS...\n[    0.240] ext2-fs: mounted root (ext2 filesystem) readonly.\n[    0.310] eth0: 3Com 3c59x Vortex at 0xec00, IRQ 11';
        }
        if (cmd === 'uname -r') return '2.4.18-i386';
        if (cmd === 'cat /proc/cpuinfo') return 'processor : 0\nvendor_id : GenuineIntel\nmodel name: Pentium III (Coppermine)\ncpu MHz   : 733.000';
        if (cmd === 'lsmod') return 'Module                  Size  Used by\n3c59x                  24912   1\nsoundcore               3236   0';
        if (cmd === 'free -m') return '             total       used       free\nMem:           128         44         84';
        return cmd + ': command not found (try: help)';
    }

    function mountCliSandbox(container, cfg) {
        container.innerHTML =
            '<div class="cli-box">' +
                '<div class="cli-chips">' +
                    cfg.chips.map(function (c) {
                        return '<button type="button" class="cli-chip" data-cmd="' + c.replace(/"/g, '&quot;') + '">' + c + '</button>';
                    }).join('') +
                '</div>' +
                '<pre class="cli-output" id="cli-out">' + cfg.welcome + '</pre>' +
                '<form class="cli-form" id="cli-form">' +
                    '<span class="cli-prompt">' + cfg.prompt + '</span>' +
                    '<input type="text" class="cli-input" id="cli-in" autocomplete="off" spellcheck="false" placeholder="Type command...">' +
                '</form>' +
            '</div>';

        var outEl = container.querySelector('#cli-out');
        var inEl = container.querySelector('#cli-in');
        var formEl = container.querySelector('#cli-form');
        var cmdHistory = [];
        var histIdx = -1;

        function exec(cmd) {
            var trimmed = String(cmd || '').trim();
            if (!trimmed) return;
            cmdHistory.push(trimmed);
            histIdx = cmdHistory.length;
            if (trimmed.toLowerCase() === 'clear' || trimmed.toUpperCase() === 'CLS') {
                outEl.textContent = '';
                return;
            }
            var res = cfg.runner(trimmed);
            outEl.textContent += (outEl.textContent ? '\n' : '') + cfg.prompt + trimmed + (res ? '\n' + res : '');
            outEl.scrollTop = outEl.scrollHeight;
        }

        formEl.onsubmit = function (e) {
            e.preventDefault();
            exec(inEl.value);
            inEl.value = '';
        };

        inEl.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowUp' && cmdHistory.length) {
                e.preventDefault();
                histIdx = Math.max(0, histIdx - 1);
                inEl.value = cmdHistory[histIdx] || '';
            } else if (e.key === 'ArrowDown' && cmdHistory.length) {
                e.preventDefault();
                histIdx = Math.min(cmdHistory.length, histIdx + 1);
                inEl.value = histIdx < cmdHistory.length ? cmdHistory[histIdx] : '';
            }
        });

        container.querySelectorAll('.cli-chip').forEach(function (btn) {
            btn.onclick = function () { exec(btn.dataset.cmd); };
        });
    }

    function mountMac1Sandbox(container) {
        container.innerHTML =
            '<div class="mac1-desktop">' +
                '<div class="mac1-menubar">' +
                    '<span></span><span>File</span><span>Edit</span><span>View</span><span>Special</span>' +
                '</div>' +
                '<div class="mac1-workspace">' +
                    '<div class="mac1-icons">' +
                        '<button type="button" class="mac1-icon" id="mac-hd"><span>💾</span><small>Macintosh HD</small></button>' +
                        '<button type="button" class="mac1-icon" id="mac-calc-btn"><span>🧮</span><small>Calculator</small></button>' +
                        '<button type="button" class="mac1-icon" id="mac-trash"><span>🗑️</span><small>Trash</small></button>' +
                    '</div>' +
                    '<div class="mac1-win" id="mac-win">' +
                        '<div class="mac1-titlebar"><span class="mac1-close" id="mac-win-close"></span><span>Macintosh HD</span></div>' +
                        '<div class="mac1-win-body" id="mac-win-body">System Folder · MacPaint · MacWrite · 400 KB Floppy</div>' +
                    '</div>' +
                    '<div class="mac1-calc" id="mac-calc" style="display:none;">' +
                        '<div class="mac1-titlebar"><span class="mac1-close" id="mac-calc-close"></span><span>Calculator</span></div>' +
                        '<div class="mac1-calc-screen" id="mac-calc-disp">0</div>' +
                        '<div class="mac1-calc-keys">' +
                            ['7','8','9','/','4','5','6','*','1','2','3','-','C','0','=','+'].map(function (k) {
                                return '<button type="button" class="mac1-key" data-k="' + k + '">' + k + '</button>';
                            }).join('') +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>';

        var win = container.querySelector('#mac-win');
        var winBody = container.querySelector('#mac-win-body');
        var calc = container.querySelector('#mac-calc');
        var disp = container.querySelector('#mac-calc-disp');
        var expr = '';

        container.querySelector('#mac-hd').onclick = function () {
            win.style.display = 'block';
            winBody.textContent = 'System Folder (Finder 1.0) · MacPaint · MacWrite · 128 KB RAM';
        };
        container.querySelector('#mac-trash').onclick = function () {
            win.style.display = 'block';
            winBody.textContent = 'Trash is empty. Drag icons here to discard.';
        };
        container.querySelector('#mac-win-close').onclick = function () { win.style.display = 'none'; };
        container.querySelector('#mac-calc-btn').onclick = function () { calc.style.display = 'block'; };
        container.querySelector('#mac-calc-close').onclick = function () { calc.style.display = 'none'; };

        container.querySelectorAll('.mac1-key').forEach(function (btn) {
            btn.onclick = function () {
                var k = btn.dataset.k;
                if (k === 'C') { expr = ''; disp.textContent = '0'; return; }
                if (k === '=') {
                    try {
                        var safe = expr.replace(/[^0-9+\-*/.]/g, '');
                        expr = safe ? String(Function('return (' + safe + ')')()) : '0';
                    } catch (e) { expr = 'Err'; }
                    disp.textContent = expr;
                    return;
                }
                expr = (expr === 'Err' ? '' : expr) + k;
                disp.textContent = expr;
            };
        });
    }

    function mountNextStepSandbox(container) {
        var apps = {
            Workspace: 'NeXT Workspace Manager: Spatial file browser + 2-bit grayscale Mach UI.',
            WorldWideWeb: 'Tim Berners-Lee built the first Web Browser & WYSIWYG HTML editor here (1990).',
            Terminal: 'Mach + BSD 4.3 Unix shell running alongside Display PostScript.',
            InterfaceBuilder: 'Drag-and-drop Objective-C AppKit UI builder (direct ancestor of Xcode).'
        };
        container.innerHTML =
            '<div class="next-stage">' +
                '<div class="next-dock">' +
                    Object.keys(apps).map(function (k, i) {
                        return '<button type="button" class="next-tile ' + (i === 0 ? 'active' : '') + '" data-app="' + k + '">' + k + '</button>';
                    }).join('') +
                '</div>' +
                '<div class="next-inspector">' +
                    '<div class="next-head">NeXTSTEP Inspector</div>' +
                    '<div class="next-body" id="next-body">' + apps.Workspace + '</div>' +
                '</div>' +
            '</div>';
        container.querySelectorAll('.next-tile').forEach(function (btn) {
            btn.onclick = function () {
                container.querySelectorAll('.next-tile').forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');
                container.querySelector('#next-body').textContent = apps[btn.dataset.app];
            };
        });
    }

    function mountWin95Sandbox(container) {
        var mode = 'win95';
        var startOpen = false;
        function draw() {
            if (mode === 'win31') {
                container.innerHTML =
                    '<div class="win31-box">' +
                        '<div class="win95-switch-bar">' +
                            '<button type="button" class="m-btn active" id="w-31">Win 3.1 (1992)</button>' +
                            '<button type="button" class="m-btn" id="w-95">Win 95 (1995)</button>' +
                        '</div>' +
                        '<div class="win31-progman">' +
                            '<div class="win31-bar">Program Manager</div>' +
                            '<div class="win31-groups">' +
                                '<div class="win31-grp">📁 Main</div><div class="win31-grp">📁 Accessories</div><div class="win31-grp">🎮 Games</div>' +
                            '</div>' +
                        '</div>' +
                    '</div>';
            } else {
                container.innerHTML =
                    '<div class="win95-box">' +
                        '<div class="win95-switch-bar">' +
                            '<button type="button" class="m-btn" id="w-31">Win 3.1 (1992)</button>' +
                            '<button type="button" class="m-btn active" id="w-95">Win 95 (1995)</button>' +
                        '</div>' +
                        '<div class="win95-desk">' +
                            (startOpen ? '<div class="win95-startmenu"><div>📁 Programs</div><div>📄 Documents</div><div>⚙️ Settings</div><div>🔍 Find</div></div>' : '<div style="color:#fff;font-size:11px;">Click Start to inspect the 1995 Taskbar revolution!</div>') +
                            '<div class="win95-bar"><button type="button" class="m-btn" id="w-start">⊞ Start</button><span class="win95-task">📁 Explorer</span></div>' +
                        '</div>' +
                    '</div>';
            }
            var b31 = container.querySelector('#w-31'), b95 = container.querySelector('#w-95'), st = container.querySelector('#w-start');
            if (b31) b31.onclick = function () { mode = 'win31'; startOpen = false; draw(); };
            if (b95) b95.onclick = function () { mode = 'win95'; draw(); };
            if (st) st.onclick = function () { startOpen = !startOpen; draw(); };
        }
        draw();
    }

    function mountBeosSandbox(container) {
        var threads = [
            { name: 'Audio Mixer (RT)', load: 68 },
            { name: 'Tracker BFS Indexer', load: 42 },
            { name: 'Video Decoder #1', load: 81 }
        ];
        function draw() {
            container.innerHTML =
                '<div class="beos-box">' +
                    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                        '<strong>BeOS SMP Thread Monitor</strong>' +
                        '<button type="button" class="m-btn" id="beos-spawn">+ Spawn Thread</button>' +
                    '</div>' +
                    threads.map(function (t) {
                        return '<div class="beos-row"><span>' + t.name + '</span><div class="beos-meter"><div style="width:' + t.load + '%"></div></div></div>';
                    }).join('') +
                '</div>';
            container.querySelector('#beos-spawn').onclick = function () {
                if (threads.length >= 6) threads.pop();
                threads.push({ name: 'Media Stream #' + (threads.length + 1), load: 35 + Math.floor(Math.random() * 55) });
                draw();
            };
        }
        draw();
    }

    function mountAquaSandbox(container) {
        var stateText = 'Quartz 2D PDF Compositor · Protected Memory Active';
        function draw() {
            container.innerHTML =
                '<div class="aqua-stage">' +
                    '<div class="aqua-win" id="aqua-win">' +
                        '<div class="aqua-title">' +
                            '<div class="aqua-lights"><button type="button" class="aq-dot r" id="aq-r"></button><button type="button" class="aq-dot y" id="aq-y"></button><button type="button" class="aq-dot g" id="aq-g"></button></div>' +
                            '<span>Finder — Mac OS X 10.0</span>' +
                        '</div>' +
                        '<div class="aqua-body">' + stateText + '</div>' +
                    '</div>' +
                    '<div class="aqua-dock">' +
                        '<span class="aq-ico">🧭</span><span class="aq-ico">✉️</span><span class="aq-ico">>_</span><span class="aq-ico">🎵</span>' +
                    '</div>' +
                '</div>';
            container.querySelector('#aq-r').onclick = function () { stateText = 'Window closed (Mach process still protected)'; draw(); };
            container.querySelector('#aq-y').onclick = function () { stateText = 'Minimized to Aqua Dock with Genie effect!'; draw(); };
            container.querySelector('#aq-g').onclick = function () { stateText = 'Zoomed! Protected memory prevents system-wide crashes.'; draw(); };
        }
        draw();
    }

    function mountAltoSandbox(container) {
        var ethLog = '3 Mbps Ethernet: IDLE (Coax Tap #04)';
        var evalResult = 'Smalltalk-76 Workspace ready. Click "Do It" to evaluate!';
        function draw() {
            container.innerHTML =
                '<div class="alto-desk">' +
                    '<div class="alto-win">' +
                        '<div class="alto-title">Smalltalk-76 Workspace (Alto 1-bit CRT)</div>' +
                        '<div class="alto-body">' +
                            '<div class="alto-code" id="alto-code">3 + 4 * 2</div>' +
                            '<div style="display:flex;gap:6px;margin:6px 0;flex-wrap:wrap;">' +
                                '<button type="button" class="m-btn" id="alto-do">Do It</button>' +
                                '<button type="button" class="m-btn" id="alto-rev">\'Alto\' reversed</button>' +
                                '<button type="button" class="m-btn" id="alto-eth">Ping Ethernet</button>' +
                            '</div>' +
                            '<div class="alto-out" id="alto-out">' + evalResult + '\n' + ethLog + '</div>' +
                        '</div>' +
                    '</div>' +
                '</div>';
            container.querySelector('#alto-do').onclick = function () {
                evalResult = '=> 11  (SmallInteger evaluated in Smalltalk VM)';
                draw();
            };
            container.querySelector('#alto-rev').onclick = function () {
                evalResult = '=> \'otlA\'  (String object message #reversed)';
                draw();
            };
            container.querySelector('#alto-eth').onclick = function () {
                ethLog = '3 Mbps Ethernet: 128-byte packet -> PARC Dover Laser Printer (1.2ms)';
                draw();
            };
        }
        draw();
    }

    function mountSparshSandbox(container) {
        var hasAudio = typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext);
        var hasCanvas = typeof document !== 'undefined' && !!document.createElement('canvas').getContext;
        var hasIDB = typeof indexedDB !== 'undefined';
        container.innerHTML =
            '<div class="sparsh-box">' +
                '<div class="sparsh-head">SPARSH OS Web Runtime (Live Host Telemetry)</div>' +
                '<div class="sparsh-stats">' +
                    '<div><span>Web Audio API:</span> <strong>' + (hasAudio ? 'ACTIVE' : 'N/A') + '</strong></div>' +
                    '<div><span>HTML5 Canvas:</span> <strong>' + (hasCanvas ? 'ACTIVE' : 'N/A') + '</strong></div>' +
                    '<div><span>IndexedDB VFS:</span> <strong>' + (hasIDB ? 'ACTIVE' : 'N/A') + '</strong></div>' +
                    '<div><span>Viewport:</span> <strong>' + (typeof window !== 'undefined' ? window.innerWidth + '×' + window.innerHeight : 'N/A') + '</strong></div>' +
                '</div>' +
                '<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;">' +
                    '<button type="button" class="m-btn" data-launch="creative-studio">🎨 Creative Studio</button>' +
                    '<button type="button" class="m-btn" data-launch="music-studio">🎵 Music Studio</button>' +
                    '<button type="button" class="m-btn" data-launch="terminal">📟 Terminal</button>' +
                    '<button type="button" class="m-btn" data-launch="quake">🎮 LibreQuake</button>' +
                '</div>' +
            '</div>';
        container.querySelectorAll('[data-launch]').forEach(function (btn) {
            btn.onclick = function () {
                var id = btn.dataset.launch;
                try {
                    if (window.parent && window.parent !== window && typeof window.parent.openApp === 'function') {
                        window.parent.openApp(id);
                    }
                } catch (_) {}
            };
        });
    }

    function mount(exhibit, container) {
        if (!exhibit || !container) return false;
        if (exhibit.id === 'alto') { mountAltoSandbox(container); return true; }
        if (exhibit.id === 'sparsh') { mountSparshSandbox(container); return true; }
        if (exhibit.id === 'unix') {
            mountCliSandbox(container, {
                prompt: '$ ',
                welcome: 'UNIX Time-Sharing System V6 (tty0)\nType "help" or tap a command above.',
                chips: ['ls', 'cat sys.log | grep ERR', 'cat notes.txt | grep unix | wc -l', 'who', 'ps', 'clear'],
                runner: runUnixCommand
            });
            return true;
        }
        if (exhibit.id === 'msdos') {
            mountCliSandbox(container, {
                prompt: 'C:\\>',
                welcome: 'Microsoft(R) MS-DOS(R) Version 5.00\n(C)Copyright Microsoft Corp 1981-1991.',
                chips: ['DIR', 'VER', 'MEM', 'TREE', 'TYPE AUTOEXEC.BAT', 'CLS'],
                runner: runDosCommand
            });
            return true;
        }
        if (exhibit.id === 'mac1') {
            mountMac1Sandbox(container);
            return true;
        }
        if (exhibit.id === 'nextstep') { mountNextStepSandbox(container); return true; }
        if (exhibit.id === 'linux') {
            mountCliSandbox(container, {
                prompt: 'torvalds@linux:~$ ',
                welcome: 'Linux 2.4.18 (tty1) — Type "help" or tap a command above.',
                chips: ['dmesg', 'uname -r', 'cat /proc/cpuinfo', 'lsmod', 'free -m', 'clear'],
                runner: runLinuxCommand
            });
            return true;
        }
        if (exhibit.id === 'win95') { mountWin95Sandbox(container); return true; }
        if (exhibit.id === 'beos') { mountBeosSandbox(container); return true; }
        if (exhibit.id === 'aqua') { mountAquaSandbox(container); return true; }
        return false;
    }

    global.OSMuseumSandboxes = {
        mount: mount,
        runUnixCommand: runUnixCommand,
        runDosCommand: runDosCommand,
        runLinuxCommand: runLinuxCommand
    };
})(typeof window !== 'undefined' ? window : globalThis);
