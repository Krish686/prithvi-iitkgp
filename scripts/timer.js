// ===========================
// COUNTDOWN TIMER
// ===========================
(function() {
    const d = document.getElementById('d');
    if (!d) return; // Exit if timer elements don't exist (e.g., on team page)

    const targetDate = new Date("2026-04-03T09:00:00+05:30").getTime();

    const timer = setInterval(() => {
        const now = new Date().getTime();
        const diff = targetDate - now;

        if (diff < 0) {
            clearInterval(timer);
            document.getElementById('d').innerText = '00';
            document.getElementById('h').innerText = '00';
            document.getElementById('m').innerText = '00';
            document.getElementById('s').innerText = '00';
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById('d').innerText = String(days).padStart(2, '0');
        document.getElementById('h').innerText = String(hours).padStart(2, '0');
        document.getElementById('m').innerText = String(minutes).padStart(2, '0');
        document.getElementById('s').innerText = String(seconds).padStart(2, '0');
    }, 1000);
})();