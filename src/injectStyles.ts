let injected = false;

export function injectStyles(): void {
  if (injected || typeof document === 'undefined') return;

  const existing = document.querySelector('style[data-rsm-styles]');
  if (existing) {
    injected = true;
    return;
  }

  const style = document.createElement('style');
  style.setAttribute('data-rsm-styles', '');
  style.textContent = `.rsm-root{position:relative;overflow:hidden;width:100%;min-width:0}.rsm-static{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rsm-viewport{overflow:hidden;width:100%;direction:ltr}.rsm-fade{mask-image:linear-gradient(to right,transparent 0,black 5%,black 95%,transparent 100%);-webkit-mask-image:linear-gradient(to right,transparent 0,black 5%,black 95%,transparent 100%)}.rsm-track{display:flex;direction:ltr;width:max-content;animation-name:rsm-marquee-scroll;animation-timing-function:linear;animation-iteration-count:infinite;will-change:transform}.rsm-item{flex:0 0 auto;white-space:nowrap}.rsm-measure{position:absolute;visibility:hidden;pointer-events:none;top:0;left:0;white-space:nowrap}.rsm-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}@keyframes rsm-marquee-scroll{from{transform:translateX(0)}to{transform:translateX(calc(-1 * var(--marquee-distance,0px)))}}@media (prefers-reduced-motion:reduce){.rsm-track{animation:none!important}.rsm-viewport{overflow-x:auto;-webkit-overflow-scrolling:touch}}`;

  document.head.appendChild(style);
  injected = true;
}
