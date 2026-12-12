import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CreateUserRequestSchema,
  CreateUserResponseSchema,
  UserResponseSchema,
} from '../../src/api/models/user.model';

test('user response schema accepts the JSONPlaceholder user contract', () => {
  const result = UserResponseSchema.safeParse({
    id: 1,
    name: 'Leanne Graham',
    username: 'Bret',
    email: 'Sincere@april.biz',
  });

  assert.equal(result.success, true);
});

test('user response schema rejects missing required fields', () => {
  const result = UserResponseSchema.safeParse({
    id: 1,
    name: 'Leanne Graham',
  });

  assert.equal(result.success, false);
});

test('create-user request and response schemas validate contract fields', () => {
  const request = CreateUserRequestSchema.safeParse({
    name: 'Jane Doe',
    username: 'janedoe',
    email: 'jane@example.com',
  });
  const response = CreateUserResponseSchema.safeParse({
    id: 101,
    name: 'Jane Doe',
    username: 'janedoe',
    email: 'jane@example.com',
  });

  assert.equal(request.success, true);
  assert.equal(response.success, true);
});
