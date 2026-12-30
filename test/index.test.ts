import 'jest-extended';
import * as commands from '../src/commands';
import { createProgram } from '../src/index';

describe('from-url CLI exit code', () => {
  let validateFromUrlSpy: jest.SpyInstance;
  let originalExitCode: typeof process.exitCode;

  beforeEach(() => {
    originalExitCode = process.exitCode;
    process.exitCode = undefined;
    validateFromUrlSpy = jest.spyOn(commands, 'validateFromUrl');
  });

  afterEach(() => {
    validateFromUrlSpy.mockRestore();
    process.exitCode = originalExitCode;
  });

  it('preserves exit code 1 when validation fails and returns { pass: false }', async () => {
    validateFromUrlSpy.mockImplementationOnce(async () => {
      process.exitCode = 1;
      return { pass: false };
    });

    await createProgram().parseAsync([
      'node',
      'cms-mrf-validator',
      'from-url',
      'http://example.org/invalid.json',
      '--schema-version',
      'v1.0.0',
      '-t',
      'allowed-amounts'
    ]);

    expect(process.exitCode).toBe(1);
  });

  it('preserves exit code 1 when ToC passes but a referenced file fails', async () => {
    validateFromUrlSpy.mockImplementationOnce(async () => {
      process.exitCode = 1;
      return { pass: true };
    });

    await createProgram().parseAsync([
      'node',
      'cms-mrf-validator',
      'from-url',
      'http://example.org/toc.json',
      '--schema-version',
      'v1.0.0',
      '-t',
      'table-of-contents',
      '-y'
    ]);

    expect(process.exitCode).toBe(1);
  });

  it('does not set a failing exit code when validation passes', async () => {
    validateFromUrlSpy.mockResolvedValueOnce({ pass: true });

    await createProgram().parseAsync([
      'node',
      'cms-mrf-validator',
      'from-url',
      'http://example.org/valid.json',
      '--schema-version',
      'v1.0.0'
    ]);

    expect(process.exitCode).not.toBe(1);
  });

  it('does not set a failing exit code for a passing multi-entry ZIP returning undefined', async () => {
    validateFromUrlSpy.mockResolvedValueOnce(undefined);

    await createProgram().parseAsync([
      'node',
      'cms-mrf-validator',
      'from-url',
      'http://example.org/multi.zip',
      '--schema-version',
      'v1.0.0'
    ]);

    expect(process.exitCode).not.toBe(1);
  });

  it('preserves exit code 1 when download or URL check fails', async () => {
    validateFromUrlSpy.mockImplementationOnce(async () => {
      process.exitCode = 1;
      return undefined;
    });

    await createProgram().parseAsync([
      'node',
      'cms-mrf-validator',
      'from-url',
      'http://example.org/missing.json',
      '--schema-version',
      'v1.0.0'
    ]);

    expect(process.exitCode).toBe(1);
  });
});
