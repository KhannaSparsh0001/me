window.OS_MUSEUM_EXHIBITS = [
    {
        id: 'unix',
        year: '1971',
        name: 'UNIX V6 / V7',
        creator: 'Bell Labs (Thompson & Ritchie)',
        category: 'cli',
        kernel: 'Monolithic C Kernel',
        minSpec: 'PDP-11 · 128 KB RAM',
        skinClass: 'skin-unix',
        tagline: 'Everything is a file, and small tools compose via pipes.',
        previewTitle: 'tty0 — /usr/ken',
        previewSample: '$ cat notes.txt | grep unix | wc -l\n4\n$ who\nken      tty0  Oct 14 09:12\ndmr      tty1  Oct 14 09:14',
        innovations: [
            'Rewritten in C (1973), making an OS portable across hardware for the first time.',
            'Hierarchical filesystem, unified I/O ("everything is a file"), and composable pipes.',
            'Spawned BSD, Linux, macOS, and virtually every modern cloud server.'
        ],
        legacy: 'Set the architectural DNA of POSIX, shells, and modern DevOps tooling.'
    },
    {
        id: 'msdos',
        year: '1981',
        name: 'MS-DOS 5.0',
        creator: 'Microsoft / IBM PC',
        category: 'cli',
        kernel: 'Single-Task Real-Mode',
        minSpec: '8088 CPU · 64–640 KB RAM',
        skinClass: 'skin-dos',
        tagline: 'The 16-bit disk OS that put IBM PCs on every desk.',
        previewTitle: 'C:\\> COMMAND.COM',
        previewSample: 'MS-DOS Version 5.00\nC:\\> MEM\n655360 bytes total conventional memory\n598416 bytes available to MS-DOS',
        innovations: [
            'Standardized PC boot, FAT12/FAT16 filesystems, and `.EXE`/`.COM` binaries.',
            '640 KB conventional memory boundary drove EMS/XMS memory extenders.',
            'Hosted the golden era of Lotus 1-2-3, WordPerfect, DOOM, and early Windows.'
        ],
        legacy: 'C:\\> drive letters, backslashes, and batch scripts still echo in Windows today.'
    },
    {
        id: 'mac1',
        year: '1984',
        name: 'Macintosh System 1',
        creator: 'Apple Computer',
        category: 'early-gui',
        kernel: 'Cooperative Single-App ROM',
        minSpec: '68000 8 MHz · 128 KB RAM',
        skinClass: 'skin-mac1',
        tagline: 'Brought Xerox PARC’s mouse, menus, and trash can to consumers.',
        previewTitle: 'Finder 1.0 — Macintosh HD',
        previewSample: '[File] [Edit] [View] [Special]\nMacintosh HD (400 KB Floppy) · Trash: Empty',
        innovations: [
            'Single top menu bar, overlapping windows, icons, and drag-and-drop Trash.',
            'QuickDraw graphics routines in 64 KB ROM delivered crisp 1-bit UI on 512×342 CRT.',
            'WYSIWYG typography with proportionally spaced fonts.'
        ],
        legacy: 'Defined the desktop metaphor that every mainstream OS adopted.'
    },
    {
        id: 'nextstep',
        year: '1989',
        name: 'NeXTSTEP',
        creator: 'NeXT (Steve Jobs)',
        category: 'workstation',
        kernel: 'Mach + BSD 4.3 Hybrid',
        minSpec: '68030 25 MHz · 8 MB RAM',
        skinClass: 'skin-next',
        tagline: 'Object-oriented Unix workstation where the World Wide Web was born.',
        previewTitle: 'Workspace Manager — NeXT',
        previewSample: 'Display PostScript · Objective-C AppKit\nDock: [Browser] [Terminal] [Mail] [WorldWideWeb]',
        innovations: [
            'Unified Display PostScript rendering (same graphics on screen and laser printer).',
            'Interface Builder & Objective-C AppKit (later became Cocoa in macOS/iOS).',
            'Tim Berners-Lee built the first web browser & server on a NeXTcube.'
        ],
        legacy: 'Directly evolved into macOS, iOS, and modern Apple frameworks.'
    },
    {
        id: 'linux',
        year: '1991',
        name: 'Linux 0.01 → 2.4',
        creator: 'Linus Torvalds + GNU',
        category: 'cli',
        kernel: 'Monolithic Modular Kernel',
        minSpec: '386SX · 2–4 MB RAM',
        skinClass: 'skin-linux',
        tagline: 'An open-source hobby kernel that conquered servers, phones, and supercomputers.',
        previewTitle: 'tty1 — dmesg',
        previewSample: 'Linux version 0.01 (torvalds@kruuna)\nHello everybody out there using minix -\nI\'m doing a (free) operating system...',
        innovations: [
            'GPL open collaboration model paired with GNU userland tools.',
            'Loadable kernel modules, virtual filesystems (`/proc`), and symmetric multiprocessing.',
            'Powers Android, cloud containers, and 100% of Top500 supercomputers.'
        ],
        legacy: 'Proved community-built open infrastructure could outscale proprietary Unix.'
    },
    {
        id: 'win95',
        year: '1995',
        name: 'Windows 95',
        creator: 'Microsoft',
        category: 'consumer',
        kernel: 'Hybrid 16/32-bit VMM',
        minSpec: '386DX · 4 MB RAM',
        skinClass: 'skin-win95',
        tagline: 'Introduced the Start Button, Taskbar, and Plug & Play to the masses.',
        previewTitle: 'Start · Taskbar · Win95',
        previewSample: '[Start] -> Programs -> Accessories -> Notepad\nPreemptive 32-bit multitasking + Long Filenames (255 chars)',
        innovations: [
            'Start Menu + Taskbar window switching replaced Windows 3.1 Program Manager.',
            'Preemptive multitasking for Win32 apps and Plug & Play hardware detection.',
            'Integrated TCP/IP networking and DirectX gaming.'
        ],
        legacy: 'The desktop ergonomics blueprint you are browsing right now!'
    },
    {
        id: 'beos',
        year: '1995',
        name: 'BeOS R5',
        creator: 'Be Inc. (Jean-Louis Gassée)',
        category: 'workstation',
        kernel: 'Pervasive Multithreaded Kernel',
        minSpec: 'Dual PowerPC / x86 · 16 MB RAM',
        skinClass: 'skin-beos',
        tagline: 'The "Media OS" engineered from scratch for real-time audio/video.',
        previewTitle: 'Tracker — /boot/home',
        previewSample: '64-bit Journaled BFS (Database-like Attributes)\nSMP Threads: 8 Active · Latency: < 3ms',
        innovations: [
            'Pervasive multithreading: every window ran in its own thread so UIs never froze.',
            'Be File System (BFS) acted like a relational database with indexed file attributes.',
            'Booted in ~10 seconds on 1990s hardware while playing multiple video streams.'
        ],
        legacy: 'Inspired Haiku OS and modern low-latency media pipelines.'
    },
    {
        id: 'aqua',
        year: '2001',
        name: 'Mac OS X 10.0 Aqua',
        creator: 'Apple Computer',
        category: 'consumer',
        kernel: 'XNU (Mach + FreeBSD)',
        minSpec: 'PowerPC G3 · 128 MB RAM',
        skinClass: 'skin-aqua',
        tagline: 'Fused NeXTSTEP’s Unix core with a hardware-composited Aqua GUI.',
        previewTitle: 'Finder — Aqua Compositor',
        previewSample: '🔴 🟡 🟢  Macintosh HD\nQuartz PDF Compositor + Protected Memory + Dock',
        innovations: [
            'Protected memory & preemptive multitasking finally ended Classic Mac crashes.',
            'Quartz 2D PDF-based compositor with live transparency and drop shadows.',
            'Full UNIX terminal alongside consumer desktop apps.'
        ],
        legacy: 'Established the modern macOS architecture still shipping today.'
    }
];
