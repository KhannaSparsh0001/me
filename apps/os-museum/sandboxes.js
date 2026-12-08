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

        function exec(cmd) {
            var trimmed = String(cmd || '').trim();
            if (!trimmed) return;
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

    function mount(exhibit, container) {
        if (!exhibit || !container) return false;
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
        return false;
    }

    global.OSMuseumSandboxes = {
        mount: mount,
        runUnixCommand: runUnixCommand,
        runDosCommand: runDosCommand
    };
})(typeof window !== 'undefined' ? window : globalThis);
