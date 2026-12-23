import '@testing-library/jest-dom/vitest';
import { server } from '@/mocks/server';
import { resetMockDb } from '@/mocks/handlers';

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => { server.resetHandlers(); resetMockDb(); });
afterAll(() => server.close());
