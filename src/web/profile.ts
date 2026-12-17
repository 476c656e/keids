import { createButton, createCard, createListRow, createSwitch, createTextField, createToast, setButtonState } from '../dom';
import { el, icon } from './elements';

const storageKey = 'keids-example-profile';
const nameError = '표시 이름을 두 글자 이상 입력해 주세요.';

type Profile = {
  name: string;
  notifications: boolean;
};

function hasMinimumNameLength(name: string) {
  const characters = new Intl.Segmenter('ko', { granularity: 'grapheme' }).segment(name)[Symbol.iterator]();
  characters.next();
  return characters.next().done === false;
}

function loadProfile(): Profile {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved) {
      const profile: unknown = JSON.parse(saved);
      if (typeof profile === 'object' && profile !== null
        && 'name' in profile && typeof profile.name === 'string'
        && 'notifications' in profile && typeof profile.notifications === 'boolean') {
        return { name: profile.name, notifications: profile.notifications };
      }
    }
  } catch {
    // Storage can be unavailable, or the saved value can be malformed.
  }
  return { name: '김민서', notifications: true };
}

export function renderProfile(signal: AbortSignal): HTMLElement {
  const savedProfile = loadProfile();
  const name = createTextField({
    name: 'name',
    label: '표시 이름',
    hint: '프로필에 표시할 이름을 두 글자 이상 입력해 주세요.',
    value: savedProfile.name,
    autoComplete: 'name',
    required: true,
  });
  name.element.classList.add('kg-profile-name-row');

  const notifications = createSwitch({
    label: '이메일 알림',
    hideLabel: true,
    checked: savedProfile.notifications,
  });
  const notificationsRow = createListRow({
    title: '이메일 알림',
    description: '내 계정에 관한 소식을 이메일로 받아요.',
    trailing: notifications.element,
  });
  notificationsRow.classList.add('kg-profile-notifications-row');

  const submit = createButton({ label: '변경사항 저장', type: 'submit' });
  const toast = createToast(() => submit.focus());
  const feedback = el('div', 'kg-profile-feedback', toast.element);
  const storageError = el('p', 'kg-profile-error', '이 브라우저에 설정을 저장할 수 없어요. 브라우저 설정을 확인해 주세요.');
  storageError.setAttribute('role', 'alert');

  const title = el('h2', '', '내 프로필');
  title.id = 'profile-settings';
  const form = el('form', 'kg-profile-form',
    el('div', 'kg-profile-heading', el('span', 'kg-profile-avatar', icon('user-round', 23)), title),
    el('div', 'kg-profile-fields', name.element, notificationsRow),
    el('div', 'kg-profile-actions', submit),
  );
  form.setAttribute('aria-labelledby', title.id);
  form.noValidate = true;

  let nameInvalid = false;
  let saveTimer: number | undefined;

  function clearFeedback() {
    toast.clear();
    storageError.remove();
  }

  function setSaving(saving: boolean) {
    name.input.disabled = saving;
    notifications.input.disabled = saving;
    setButtonState(submit, { label: saving ? '저장 중' : '변경사항 저장', loading: saving, disabled: saving });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (saveTimer !== undefined) return;
    clearFeedback();

    const trimmedName = name.input.value.trim();
    nameInvalid = !hasMinimumNameLength(trimmedName);
    name.setError(nameInvalid ? nameError : undefined);
    if (nameInvalid) {
      name.input.focus();
      return;
    }

    const value = { name: trimmedName, notifications: notifications.input.checked };
    setSaving(true);
    saveTimer = window.setTimeout(() => {
      saveTimer = undefined;
      setSaving(false);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(value));
        name.input.value = value.name;
        toast.show('프로필 설정을 저장했어요.');
      } catch {
        feedback.append(storageError);
      }
    }, 500);
  }, { signal });
  signal.addEventListener('abort', () => window.clearTimeout(saveTimer), { once: true });

  name.input.addEventListener('input', () => {
    if (nameInvalid && hasMinimumNameLength(name.input.value.trim())) {
      nameInvalid = false;
      name.setError();
    }
    clearFeedback();
  }, { signal });
  notifications.input.addEventListener('change', clearFeedback, { signal });

  const card = createCard(form);
  card.classList.add('kg-profile-card');
  card.dataset.kDensity = 'compact';
  return el('article', 'kg-page',
    el('header', 'kg-page-header',
      el('h1', '', '프로필 설정'),
      el('p', '', '이름과 알림을 설정하고 저장해 보세요. 저장한 설정은 이 브라우저에서 다시 불러올 수 있어요.'),
    ),
    card,
    feedback,
  );
}
