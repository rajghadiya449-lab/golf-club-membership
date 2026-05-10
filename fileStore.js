const fs = require('fs/promises');
const path = require('path');

const storePath = path.join(__dirname, '..', 'data', 'store.json');

const createDefaultStore = () => ({
  users: [],
  bookings: [],
  membershipPurchases: []
});

const ensureStore = async () => {
  await fs.mkdir(path.dirname(storePath), { recursive: true });

  try {
    await fs.access(storePath);
  } catch (error) {
    await fs.writeFile(storePath, JSON.stringify(createDefaultStore(), null, 2));
  }
};

const readStore = async () => {
  await ensureStore();
  const raw = await fs.readFile(storePath, 'utf8');

  try {
    const parsed = JSON.parse(raw);
    return {
      ...createDefaultStore(),
      ...parsed
    };
  } catch (error) {
    const fallback = createDefaultStore();
    await fs.writeFile(storePath, JSON.stringify(fallback, null, 2));
    return fallback;
  }
};

const writeStore = async (nextState) => {
  await ensureStore();
  await fs.writeFile(storePath, JSON.stringify(nextState, null, 2));
  return nextState;
};

const updateStore = async (updater) => {
  const currentState = await readStore();
  const draft = structuredClone(currentState);
  const updatedState = await updater(draft);
  return writeStore(updatedState || draft);
};

module.exports = {
  readStore,
  writeStore,
  updateStore,
  storePath
};
