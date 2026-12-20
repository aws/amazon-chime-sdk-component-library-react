// Copyright Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: Apache-2.0

import { act, renderHook, waitFor } from '@testing-library/react';
import { VoiceFocusDeviceTransformer } from 'amazon-chime-sdk-js';
import React from 'react';

import {
  VoiceFocusProvider,
  useVoiceFocus,
} from '../../../src/providers/VoiceFocusProvider';
import { JoinMeetingInfo } from '../../../src/types';

it('does not create a transform device for an empty device id', async () => {
  const transformed = { stop: jest.fn() };
  const createTransformDevice = jest.fn().mockResolvedValue(transformed);
  const transformer = {
    isSupported: () => true,
    createTransformDevice,
  } as unknown as VoiceFocusDeviceTransformer;
  jest
    .spyOn(VoiceFocusDeviceTransformer, 'create')
    .mockResolvedValue(transformer);
  jest
    .spyOn(VoiceFocusDeviceTransformer, 'destroyVoiceFocus')
    .mockImplementation();
  const meeting = {} as JoinMeetingInfo;
  const { result, unmount } = renderHook(() => useVoiceFocus(), {
    wrapper: ({ children }) => (
      <VoiceFocusProvider createMeetingResponse={meeting}>
        {children}
      </VoiceFocusProvider>
    ),
  });
  await waitFor(() => expect(result.current.isVoiceFocusSupported).toBe(true));

  await act(async () => {
    expect(await result.current.addVoiceFocus('')).toBe('');
  });
  expect(createTransformDevice).not.toHaveBeenCalled();

  await act(async () => {
    expect(await result.current.addVoiceFocus('microphone')).toBe(transformed);
  });
  expect(createTransformDevice).toHaveBeenCalledWith('microphone');
  unmount();
  jest.restoreAllMocks();
});
