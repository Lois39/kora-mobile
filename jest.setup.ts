// Icon fonts load asynchronously and set state after render, which only adds
// act() noise to tests. Render icons as plain host components instead.
jest.mock('@expo/vector-icons', () => ({ Ionicons: 'Ionicons' }));
