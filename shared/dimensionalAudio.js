// dimensionalAudio.js
// Zero-latency lossless Base64 WAV soundscapes for portal transitions
window.PORTAL_AUDIO = {
    space: 'assets/sfx/portal-1.wav',
    fintech: 'assets/sfx/portal-2.wav',
    vanilla: 'assets/sfx/portal-3.wav'
};

window.playDimensionAudio = function(realm) {
    try {
        var src = window.PORTAL_AUDIO && window.PORTAL_AUDIO[realm];
        if (!src) return;
        var audio = new Audio(src);
        audio.volume = (window.SystemAPI && typeof window.SystemAPI.getVolume === "function") ? window.SystemAPI.getVolume() : 0.75;
        var p = audio.play();
        if (p && typeof p.catch === "function") p.catch(function() {});
    } catch (_) {}
};
