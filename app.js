/* Quarter Flip — a fair virtual quarter.
 * Randomness: crypto.getRandomValues over a full byte, then take the low bit.
 * A byte is uniform over 0..255 — 128 even, 128 odd — so the low bit is an
 * exact, unbiased 50/50 with no modulo skew.
 */
(function (root) {
  'use strict';

  var HEADS = 'Heads';
  var TAILS = 'Tails';

  /** Returns a cryptographically random byte, 0..255. */
  function randomByte(cryptoObj) {
    var c = cryptoObj || (typeof globalThis !== 'undefined' ? globalThis.crypto : null);
    if (!c || typeof c.getRandomValues !== 'function') {
      throw new Error('crypto.getRandomValues is unavailable');
    }
    return c.getRandomValues(new Uint8Array(1))[0];
  }

  /** One fair flip. Pass a byte source for testing; defaults to crypto. */
  function flip(byteSource) {
    var byte = (byteSource || randomByte)();
    return (byte & 1) === 0 ? HEADS : TAILS;
  }

  /**
   * Absolute rotateX (deg) the coin must reach to show `side`, given where it
   * sits now. Always adds whole spins so the coin visibly tumbles, then lands
   * on the face the flip already decided.
   */
  function targetRotation(currentDeg, side, spins) {
    var faceDeg = side === TAILS ? 180 : 0;
    var delta = (((faceDeg - currentDeg) % 360) + 360) % 360;
    return currentDeg + spins * 360 + delta;
  }

  /** Which face a rotation lands on — used to verify the animation stays honest. */
  function faceAt(deg) {
    var norm = (((deg % 360) + 360) % 360);
    return norm === 180 ? TAILS : (norm === 0 ? HEADS : 'Edge');
  }

  var api = {
    HEADS: HEADS,
    TAILS: TAILS,
    randomByte: randomByte,
    flip: flip,
    targetRotation: targetRotation,
    faceAt: faceAt
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.QuarterFlip = api;

  /* ---------------- UI ---------------- */
  if (typeof document === 'undefined') return;

  document.addEventListener('DOMContentLoaded', function () {
    var coin = document.getElementById('coin');
    var toss = document.getElementById('toss');
    var shadow = document.getElementById('shadow');
    var result = document.getElementById('result');
    var flipBtn = document.getElementById('flipBtn');

    var rotation = 0;
    var busy = false;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    result.dataset.state = 'idle';

    function haptic() {
      if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) { /* ignore */ } }
    }

    function doFlip() {
      if (busy) return;
      busy = true;
      flipBtn.disabled = true;
      haptic();

      var duration = reduced ? 280 : 1550;
      var side = flip();
      var spins = reduced ? 1 : 4 + (randomByte() % 3); // 4–6 tumbles, purely cosmetic

      rotation = targetRotation(rotation, side, spins);

      result.dataset.state = 'flipping';
      result.textContent = ' ';

      coin.style.transitionDuration = duration + 'ms';
      coin.style.transform = 'rotateX(' + rotation + 'deg)';

      if (!reduced && toss.animate) {
        toss.animate(
          [
            { transform: 'translateY(0) scale(1)' },
            { transform: 'translateY(-22%) scale(1.06)', offset: 0.42 },
            { transform: 'translateY(0) scale(1)' }
          ],
          { duration: duration, easing: 'cubic-bezier(.3,.05,.35,1)' }
        );
        shadow.animate(
          [
            { transform: 'scale(1)', opacity: 1 },
            { transform: 'scale(.62)', opacity: .34, offset: 0.42 },
            { transform: 'scale(1)', opacity: 1 }
          ],
          { duration: duration, easing: 'cubic-bezier(.3,.05,.35,1)' }
        );
      }

      window.setTimeout(function () {
        result.textContent = side;
        result.dataset.state = 'landed';
        coin.setAttribute('aria-label', 'Quarter landed on ' + side + '. Flip again.');
        haptic();
        busy = false;
        flipBtn.disabled = false;
      }, duration);
    }

    coin.addEventListener('click', doFlip);
    flipBtn.addEventListener('click', doFlip);

    document.addEventListener('keydown', function (e) {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        doFlip();
      }
    });

    // Exposed for automated verification only; harmless in normal use.
    window.__qf = {
      flipOnce: doFlip,
      state: function () {
        return { rotation: rotation, busy: busy, face: faceAt(rotation), text: result.textContent };
      }
    };
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
