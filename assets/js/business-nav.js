/* Business navigation: accessible disclosure; native links remain unchanged. */
(function () {
  'use strict';
  var group = document.querySelector('.navbar .nav-business');
  if (!group) return;
  var trigger = group.querySelector('.business-trigger');
  var panel = group.querySelector('.business-panel');
  var hamburger = document.querySelector('.navbar .nav-toggle');
  if (!trigger || !panel) return;
  var desktop = window.matchMedia('(min-width: 861px) and (hover: hover) and (pointer: fine)');
  var pinned = false;
  function setOpen(open) {
    trigger.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (!open) pinned = false;
  }
  function isOpen() { return !panel.hidden; }
  trigger.addEventListener('click', function () {
    if (desktop.matches) {
      if (pinned) setOpen(false);
      else { pinned = true; setOpen(true); }
    } else setOpen(!isOpen());
  });
  group.addEventListener('pointerenter', function (event) {
    if (desktop.matches && event.pointerType === 'mouse') setOpen(true);
  });
  group.addEventListener('pointerleave', function (event) {
    if (desktop.matches && event.pointerType === 'mouse' && !pinned && !panel.contains(document.activeElement)) setOpen(false);
  });
  group.addEventListener('focusout', function (event) {
    if (event.relatedTarget && !group.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener('click', function (event) {
    if (!group.contains(event.target)) setOpen(false);
  });
  group.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && isOpen()) {
      event.preventDefault(); event.stopPropagation(); setOpen(false); trigger.focus();
    }
    if (event.key === 'ArrowDown' && event.target === trigger) {
      event.preventDefault(); setOpen(true); panel.querySelector('a').focus();
    }
  });
  if (hamburger) hamburger.addEventListener('click', function () { setOpen(false); });
  if (desktop.addEventListener) desktop.addEventListener('change', function () { setOpen(false); });
})();
