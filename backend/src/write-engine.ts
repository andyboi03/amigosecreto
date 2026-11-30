import fs from 'fs';
import path from 'path';
import engine from '../node_modules/.prisma/client/libquery_engine-rhel-openssl-3.0.x.so.node';

const dir = '/tmp/prisma-engines';
const dest = path.join(dir, 'libquery_engine-rhel-openssl-3.0.x.so.node');

fs.mkdirSync(dir, { recursive: true });
if (!fs.existsSync(dest)) {
  fs.writeFileSync(dest, Buffer.from(engine));
}
