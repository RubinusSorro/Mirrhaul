// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { usePose } from '../src/services/pose';

const createDetector = vi.fn(async () => ({ estimatePoses: async () => [] }));
vi.mock('@tensorflow/tfjs-core', () => ({ setBackend: async () => true, ready: async () => {} }));
vi.mock('@tensorflow/tfjs-backend-webgl', () => ({}));
vi.mock('@tensorflow-models/pose-detection', () => ({
  createDetector, SupportedModels: { MoveNet: 'MoveNet' }, movenet: { modelType: { SINGLEPOSE_LIGHTNING: 'lightning' } } }));

it('asks the library to smooth the landmarks, using the model hosted with the app', async () => {
  renderHook(() => usePose({ current: null }, true));
  await waitFor(() => expect(createDetector).toHaveBeenCalled());
  expect(createDetector).toHaveBeenCalledWith('MoveNet', expect.objectContaining({
    enableSmoothing: true, modelUrl: '/models/movenet-lightning.json' }));
});
