// Sesión de demostración: navegación de solo lectura, sin datos reales.
window.FlowGuest = (() => {
  'use strict';
  const KEY = 'focusai.guest.readonly';
  let protectionInstalled = false;
  const isActive = () => sessionStorage.getItem(KEY) === '1';

  function clearPrivateState() {
    const empty = {
      'user.id': null, 'user.email': null, 'user.name': 'Invitado', 'user.role': 'superadmin',
      'user.accentColor': null, 'tasks.items': [], 'calendar.events': [], 'habits.items': [],
      'habits.logs': [], 'goals.items': [], 'projects.items': [], 'timer.logs': [],
      'personal.entries': [], 'personal.moodLogs': [], 'ai.chatHistory': [], 'ai.suggestions': [],
      'gamification': { xp: 0, level: 1, badges: [], streak: 0, totalTasks: 0, weekPoints: 0, challenges: [] },
    };
    FlowState.batch(() => Object.entries(empty).forEach(([key, value]) => FlowState.set(key, value)));
    const today = new Date().toISOString().slice(0, 10);
    FlowState.set('tasks.items', [
      { id: 'guest-task-1', title: 'Revisar prioridades de la semana', description: 'Ejemplo de tarea en la vista de demostración.', priority: 'high', dueDate: today, status: 'pending', completed: false, labels: ['Planificación'], createdAt: new Date().toISOString() },
      { id: 'guest-task-2', title: 'Preparar actualización del proyecto', description: 'Los cambios realizados como invitado no se guardan.', priority: 'medium', dueDate: today, status: 'pending', completed: false, labels: ['Proyecto'], createdAt: new Date().toISOString() },
    ]);
    FlowState.set('projects.items', [{ id: 'guest-project-1', name: 'Experiencia de cliente', title: 'Experiencia de cliente', description: 'Proyecto ficticio para explorar FocusAI.', status: 'active', color: '#38bdf8', createdAt: new Date().toISOString() }]);
    FlowState.set('goals.items', [{ id: 'guest-goal-1', title: 'Mejorar la coordinación del equipo', description: 'Objetivo de demostración', type: 'long', targetDate: today, completed: false, progress: 45 }]);
    FlowState.set('habits.items', [{ id: 'guest-habit-1', name: 'Planificar el día', description: 'Ejemplo de hábito', frequency: 'weekdays', color: '#38bdf8', archived: false }]);
    FlowState.set('calendar.events', [{ id: 'guest-event-1', title: 'Revisión semanal del equipo', type: 'meeting', startDate: today, endDate: today, startTime: '10:00', endTime: '10:30', description: 'Evento ficticio de demostración.' }]);
  }

  function promptLogin() {
    if (window.FlowApp?.showModal) {
      FlowApp.showModal({
        title: 'Inicia sesión para continuar',
        content: '<p>Estás explorando FocusAI como invitado. Para crear, editar, completar o guardar información, inicia sesión o crea una cuenta.</p>',
        confirmLabel: 'Ir a iniciar sesión', cancelLabel: 'Seguir explorando',
        onConfirm: () => { exit(); FlowRouter.navigate('login'); },
      });
    } else if (window.FlowApp?.toast) FlowApp.toast('Inicia sesión para realizar esta acción.', 'info');
  }

  function isSafeControl(control) {
    return control.matches(
      '#mobile-nav-toggle, #mobile-nav-close, #sidebar-toggle, #logout-btn, #guest-signin, #global-dialog button, ' +
      '[data-tab], [data-filter], [data-view], [data-mode], [data-talent-tab], [data-date-nav], ' +
      '#cal-prev, #cal-next, #cal-today, #task-search-clear, .toggle-pass, [data-modal-close], [data-close-modal]'
    );
  }

  function installProtection() {
    if (protectionInstalled) return;
    protectionInstalled = true;
    document.addEventListener('submit', event => {
      if (!isActive()) return;
      event.preventDefault(); event.stopImmediatePropagation(); promptLogin();
    }, true);
    document.addEventListener('click', event => {
      if (!isActive()) return;
      const control = event.target.closest('button, input[type="button"], input[type="submit"], [role="button"]');
      if (control?.id === 'guest-signin') {
        event.preventDefault(); event.stopImmediatePropagation(); exit(); FlowRouter.navigate('login'); return;
      }
      if (!control || isSafeControl(control) || control.disabled) return;
      event.preventDefault(); event.stopImmediatePropagation(); promptLogin();
    }, true);
    document.addEventListener('keydown', event => {
      if (!isActive()) return;
      const shortcut = (event.ctrlKey || event.metaKey) && ['k', 'n', '/'].includes(event.key.toLowerCase());
      if (shortcut) { event.preventDefault(); event.stopImmediatePropagation(); promptLogin(); }
    }, true);
    document.addEventListener('change', event => {
      if (!isActive() || !event.target.matches('[data-role-user], [data-enrollment-status]')) return;
      event.preventDefault(); event.stopImmediatePropagation(); promptLogin();
    }, true);
  }

  function decorateView() {
    if (!isActive()) return;
    const container = document.getElementById('view-container');
    if (container && !container.querySelector('.guest-mode-banner')) {
      const banner = document.createElement('aside');
      banner.className = 'guest-mode-banner';
      banner.setAttribute('aria-label', 'Modo de invitado');
      banner.innerHTML = '<span><b>Vista de invitado</b><small>Datos de ejemplo · solo lectura</small></span><button type="button" id="guest-signin">Iniciar sesión</button>';
      container.prepend(banner);
    }
    const logoutLabel = document.querySelector('#logout-btn span');
    if (logoutLabel) logoutLabel.textContent = 'Salir de invitado';
    document.getElementById('ai-fab')?.setAttribute('hidden', '');
  }

  async function restore() {
    if (!isActive()) return false;
    try {
      const session = await fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' });
      if (session.ok) {
        const logout = await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: '{}' });
        if (!logout.ok) throw new Error('No se pudo cerrar la sesión previa.');
      } else if (session.status !== 401) throw new Error('No se pudo verificar la sesión.');
    } catch (error) {
      sessionStorage.removeItem(KEY);
      FlowApp?.toast(error.message || 'No se pudo validar el modo invitado.', 'error');
      return false;
    }
    clearPrivateState();
    installProtection();
    return true;
  }

  async function enter() {
    // Verifica que el navegador no conserve una sesión real: el invitado nunca
    // debe poder abrir datos pertenecientes a una cuenta autenticada.
    try {
      const session = await fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' });
      if (session.ok) {
        const logout = await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: '{}' });
        if (!logout.ok) throw new Error('No se pudo cerrar la sesión previa.');
      } else if (session.status !== 401) throw new Error('No se pudo verificar la sesión. Intenta de nuevo.');
    } catch (error) {
      FlowApp.toast(error.message || 'No se pudo verificar el acceso de invitado.', 'error');
      return;
    }
    sessionStorage.setItem(KEY, '1');
    clearPrivateState();
    installProtection();
    FlowRouter.navigate('dashboard', {}, { replace: true });
  }

  function exit() {
    sessionStorage.removeItem(KEY);
    document.getElementById('ai-fab')?.removeAttribute('hidden');
    FlowState.set('user.id', null); FlowState.set('user.email', null);
    FlowState.set('user.name', 'Usuario'); FlowState.set('user.role', 'employee');
  }

  return { isActive, restore, enter, exit, installProtection, decorateView, promptLogin };
})();
