/*
  Script para sincronizar permisos por rol en la colección users.
  - Aplica permisos por defecto (según userSchema.getPermissionsForRole) a todos los usuarios que no tengan permisos explícitos.
  - Para evitar sobrescribir permisos explícitos, se añade sólo con $addToSet.

  Uso: node Backend/scripts/sync_permissions_by_role.js
*/
import fs from 'fs';
import path from 'path';
import { config } from 'dotenv';

const configPath = path.join(process.cwd(), 'Backend', 'config', 'config.env')
if (fs.existsSync(configPath)) config({ path: configPath })
else config()

import { dbConnection } from '../database/dbConnection.js'
import { User } from '../models/userSchema.js'

async function main(){
  await dbConnection();
  const roles = ['Admin','Doctor','Patient'];
  for (const role of roles) {
    const perms = User.getPermissionsForRole(role);
    console.log(`Applying ${perms.length} permissions for role ${role}`);
    const res = await User.updateMany({ role, permissions: { $exists: true } }, { $addToSet: { permissions: { $each: perms } } });
    console.log(`Updated role ${role}: matched ${res.matchedCount}, modified ${res.modifiedCount}`);
  }
  console.log('Done');
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1) })
