// Demo de Sofía: conversación de ejemplo, sin red. El visitante elige las respuestas.
(function () {
  var chat = document.getElementById('chat');
  var quick = document.getElementById('quick');
  if (!chat || !quick) return;

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wait = function (ms) { return reduce ? 120 : ms; };

  var STEPS = [
    {
      ask: 'Hola, soy Sofía, la asistente de esta empresa de reformas. Cuéntame, ¿qué obra tienes en mente?',
      key: 'obra',
      options: [
        { label: 'Reformar un baño', value: 'Baño' },
        { label: 'Reformar la cocina', value: 'Cocina' },
        { label: 'Reforma integral del piso', value: 'Reforma integral' }
      ]
    },
    {
      ask: 'Perfecto. ¿Para cuándo te gustaría empezar?',
      key: 'plazo',
      options: [
        { label: 'Este mes', value: 'Este mes', serio: true },
        { label: 'En 2 o 3 meses', value: 'En 2 o 3 meses', serio: true },
        { label: 'Solo estoy mirando precios', value: 'Solo mira precios', serio: false }
      ]
    },
    {
      ask: '¿Prefieres que te escriba el equipo por aquí o que te llame?',
      key: 'contacto',
      options: [
        { label: 'Por WhatsApp', value: 'WhatsApp' },
        { label: 'Que me llamen', value: 'Llamada' }
      ]
    }
  ];

  var data, step, busy;

  function bubble(text, who) {
    var b = document.createElement('div');
    b.className = 'b ' + (who === 'me' ? 'in' : 'out');
    b.textContent = text;
    chat.appendChild(b);
    chat.scrollTop = chat.scrollHeight;
    return b;
  }

  function typing() {
    var b = document.createElement('div');
    b.className = 'b out typing';
    b.setAttribute('aria-label', 'Sofía está escribiendo');
    b.innerHTML = '<i></i><i></i><i></i>';
    chat.appendChild(b);
    chat.scrollTop = chat.scrollHeight;
    return b;
  }

  function sofia(text, then) {
    var t = typing();
    setTimeout(function () {
      t.remove();
      bubble(text, 'sofia');
      if (then) then();
    }, wait(900));
  }

  function setOptions(opts, onPick) {
    quick.innerHTML = '';
    opts.forEach(function (o, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = o.label;
      b.addEventListener('click', function () { if (!busy) onPick(o); });
      quick.appendChild(b);
      if (i === 0 && !reduce) { /* el foco lo gestiona ask() */ }
    });
  }

  function ask() {
    var s = STEPS[step];
    busy = true;
    quick.innerHTML = '';
    sofia(s.ask, function () {
      busy = false;
      setOptions(s.options, function (o) {
        busy = true;
        data[s.key] = o.value;
        if (typeof o.serio === 'boolean') data.serio = o.serio;
        bubble(o.label, 'me');
        quick.innerHTML = '';
        step++;
        setTimeout(function () { step < STEPS.length ? ask() : finish(); }, wait(350));
      });
      var first = quick.querySelector('button');
      if (first && document.activeElement && document.activeElement.closest && document.activeElement.closest('#demo')) first.focus({ preventScroll: true });
    });
  }

  function finish() {
    var msg = data.serio
      ? 'Gracias. Ya he apuntado todo y he avisado al equipo: te contactan hoy mismo.'
      : 'Gracias. Te dejo apuntado lo que me has dicho. Cuando tengas fecha, escríbeme y lo vemos.';
    sofia(msg, function () {
      showOwner();
      var again = document.createElement('button');
      again.type = 'button';
      again.className = 'again';
      again.textContent = 'Volver a probar';
      again.addEventListener('click', start);
      quick.appendChild(again);
      busy = false;
    });
  }

  function showOwner() {
    var empty = document.getElementById('owner-empty');
    var dl = document.getElementById('owner-data');
    var st = document.getElementById('owner-state');
    empty.hidden = true; dl.hidden = false; st.hidden = false;
    document.getElementById('o-obra').textContent = data.obra;
    document.getElementById('o-plazo').textContent = data.plazo;
    document.getElementById('o-contacto').textContent = data.contacto;
    st.className = 'owner-state ' + (data.serio ? 'yes' : 'no');
    st.textContent = data.serio
      ? 'Consulta en serio: te llega el aviso.'
      : 'Solo mira precios: no te interrumpe, queda apuntado.';
  }

  function resetOwner() {
    document.getElementById('owner-empty').hidden = false;
    document.getElementById('owner-data').hidden = true;
    document.getElementById('owner-state').hidden = true;
  }

  function start() {
    data = {}; step = 0; busy = true;
    chat.innerHTML = '';
    quick.innerHTML = '';
    resetOwner();
    ask();
  }

  // Arranca cuando el teléfono entra en pantalla, para que se vea el primer mensaje.
  var started = false;
  function begin() { if (!started) { started = true; start(); } }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { begin(); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(document.getElementById('demo'));
  } else { begin(); }

  var go = document.getElementById('go-demo');
  if (go) go.addEventListener('click', function () {
    begin();
    setTimeout(function () { var b = quick.querySelector('button'); if (b) b.focus({ preventScroll: true }); }, wait(1200));
  });
})();
