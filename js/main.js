initLanguage();
initPointer();
initScanTime();
initEStop();
initBubbles();

Rack.init({
  onPick: id => (id ? Nav.open(id) : Nav.showRack()),
  onLeave: () => Nav.showIntro(),
});
Station.init();
Scada.init();
Nav.init();

applyLanguage();
runBoot();
Nav.fromHash();
