import * as migration_20261026_170128 from './20261026_170128';
import * as migration_20261027_000000 from './20261027_000000';
import * as migration_20261207_073716 from './20261207_073716';
import * as migration_20261215_085406_image_fields_to_base64 from './20261215_085406_image_fields_to_base64';

export const migrations = [
  {
    up: migration_20261026_170128.up,
    down: migration_20261026_170128.down,
    name: '20261026_170128',
  },
  {
    up: migration_20261027_000000.up,
    down: migration_20261027_000000.down,
    name: '20261027_000000',
  },
  {
    up: migration_20261207_073716.up,
    down: migration_20261207_073716.down,
    name: '20261207_073716',
  },
  {
    up: migration_20261215_085406_image_fields_to_base64.up,
    down: migration_20261215_085406_image_fields_to_base64.down,
    name: '20261215_085406_image_fields_to_base64'
  },
];
