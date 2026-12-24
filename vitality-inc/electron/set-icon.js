'use strict';
/* electron-builder rele l (afterPack): mete ikòn ak vèsyon sou VITALITY-INC.exe, san Wine. */
const fs = require('fs');
const path = require('path');
const ResEdit = require('resedit');

module.exports = async (ctx) => {
  const exe = path.join(ctx.appOutDir, 'VITALITY-INC.exe');
  const file = ResEdit.NtExecutable.from(fs.readFileSync(exe), { ignoreCert: true });
  const res = ResEdit.NtExecutableResource.from(file);
  const ico = ResEdit.Data.IconFile.from(fs.readFileSync(path.join(__dirname, 'icon.ico')));
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, 1, 1033, ico.icons.map((i) => i.data));
  const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
  vi.setStringValues({ lang: 1033, codepage: 1200 }, { FileDescription: 'VITALITY INC.', ProductName: 'VITALITY INC.', CompanyName: 'VITALITY INC.', InternalName: 'VITALITY-INC', OriginalFilename: 'VITALITY-INC.exe', LegalCopyright: 'VITALITY INC.' });
  const v = require('./package.json').version.split('.').map(Number);
  vi.setFileVersion(v[0], v[1], v[2], 0, 1033);
  vi.setProductVersion(v[0], v[1], v[2], 0, 1033);
  vi.outputToResourceEntries(res.entries);
  res.outputResource(file);
  fs.writeFileSync(exe, Buffer.from(file.generate()));
  console.log('Ikòn ak vèsyon mete sou VITALITY-INC.exe');
};
