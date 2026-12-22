import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useSettingsStore } from '~/stores/settings';

// Mock the useColorMode composable
vi.mock('#imports', () => ({
	useColorMode: () => ({
		value: 'dark',
		preference: 'dark',
	}),
	useAppConfig: () => ({
		ui: {
			colors: {},
		},
	}),
}));

describe('settings store', () => {
	beforeEach(() => {
		setActivePinia(createPinia());
		// Clear localStorage before each test
		localStorage.clear();
	});

	describe('initial state', () => {
		it('should have default values', () => {
			const store = useSettingsStore();
			expect(store.sidebarOpen).toBe(true);
			expect(store.isDarkMode).toBe(true);
			expect(store.currentTheme).toBe('purple');
			expect(store.currentNeutral).toBe('neutral');
			expect(store.currentRadius).toBe('md');
			expect(store.ollamaHost).toBe(window.location.hostname);
			expect(store.ollamaPort).toBe(11434);
		});
	});

	it.each([
		'http://localhost:5176/',
		'http://127.0.0.1:5176/',
		'http://localhost:8080/',
		'http://127.0.0.1:8080/',
		'http://172.25.4.238:5176/',
		'http://172.25.4.238:8080/',
	])('uses the page hostname and fixed Ollama port for %s', (url) => {
		const previousUrl = window.location.href;
		const oldSettings = JSON.stringify({ ollamaHost: '192.168.1.20', ollamaPort: 8081, theme: 'blue' });
		localStorage.setItem('app:settings', oldSettings);
		try {
			window.happyDOM.setURL(url);
			const store = useSettingsStore();
			expect(store.ollamaHost).toBe(new URL(url).hostname);
			expect(store.ollamaPort).toBe(11434);
			expect(store.currentTheme).toBe('purple');
			expect(localStorage.getItem('app:settings')).toBe(oldSettings);
		} finally {
			window.happyDOM.setURL(previousUrl);
		}
	});

	describe('actions', () => {
		it('should toggle sidebar', () => {
			const store = useSettingsStore();
			expect(store.sidebarOpen).toBe(true);
			store.toggleSidebar();
			expect(store.sidebarOpen).toBe(false);
			store.toggleSidebar();
			expect(store.sidebarOpen).toBe(true);
		});

		it('should set color mode', () => {
			const store = useSettingsStore();
			store.setColorMode('light');
			expect(store.isDarkMode).toBe(false);
			store.setColorMode('dark');
			expect(store.isDarkMode).toBe(true);
		});

		it('should set theme', () => {
			const store = useSettingsStore();
			store.setTheme('blue');
			expect(store.currentTheme).toBe('blue');
			store.setTheme('red');
			expect(store.currentTheme).toBe('red');
		});

		it('should set neutral', () => {
			const store = useSettingsStore();
			store.setNeutral('slate');
			expect(store.currentNeutral).toBe('slate');
			store.setNeutral('zinc');
			expect(store.currentNeutral).toBe('zinc');
		});

		it('should set radius', () => {
			const store = useSettingsStore();
			store.setRadius('none');
			expect(store.currentRadius).toBe('none');
			store.setRadius('lg');
			expect(store.currentRadius).toBe('lg');
		});

	});

	describe('persistence', () => {
		it('should persist settings in localStorage', () => {
			const store = useSettingsStore();

			// Modify settings
			store.setColorMode('light');
			store.setTheme('blue');
			store.setNeutral('slate');

			// Create new store instance to test persistence
			const newStore = useSettingsStore();
			expect(newStore.isDarkMode).toBe(false);
			expect(newStore.currentTheme).toBe('blue');
			expect(newStore.currentNeutral).toBe('slate');
		});
	});

	describe('color mode', () => {
		it('should initialize with dark mode', () => {
			const store = useSettingsStore();
			expect(store.isDarkMode).toBe(true);
		});

		it('should handle color mode changes', () => {
			const store = useSettingsStore();
			store.setColorMode('light');
			expect(store.isDarkMode).toBe(false);
		});
	});
});

it('restaura la personalización guardada y restablece los valores iniciales', async () => {
  const { nextTick } = await import('vue');
  localStorage.clear();
  setActivePinia(createPinia());
  const store = useSettingsStore();
  store.setFollowSystem(true);
  store.setColorMode('light');
  store.setRadius('none');
  store.setMaxWidth('6xl');
  store.setNeutral('stone');
  store.setCustomPrimaryColor('#335577');
  await nextTick();
  store.$dispose();
  setActivePinia(createPinia());
  const recovered = useSettingsStore();
  expect(recovered.followSystem).toBe(true);
  expect(recovered.isDarkMode).toBe(false);
  expect(recovered.currentRadius).toBe('none');
  expect(recovered.currentMaxWidth).toBe('6xl');
  expect(recovered.currentNeutral).toBe('stone');
  expect(recovered.customPrimaryColor).toBe('#335577');
  expect(document.documentElement.style.getPropertyValue('--ui-color-primary-500')).toBe('#335577');
  recovered.resetSettings();
  expect(recovered.currentTheme).toBe('purple');
  expect(recovered.followSystem).toBe(false);
  expect(recovered.currentMaxWidth).toBe('4xl');
  expect(recovered.currentRadius).toBe('md');
  expect(document.documentElement.style.getPropertyValue('--ui-color-primary-500')).toBe('');
});
