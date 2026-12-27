{
  lib,
  buildGoModule,
  fetchFromGitHub,
}:

buildGoModule (finalAttrs: {
  pname = "bitburner-go-filesync";
  version = "0.4.0";

  src = fetchFromGitHub {
    owner = "CTNOriginals"; # cSpell:ignore CTNOriginals
    repo = "BitburnerGoFilesync";
    tag = "v${finalAttrs.version}";
    hash = "sha256-eeVYUraScqeilJK+Uu7iUsnsl+EUxHU9vigPnzGdCms=";
  };

  vendorHash = "sha256-aa1E4q7aF2b8PKA6ekzsh7WzMNgGdj1JykRhyyILU6w=";

  meta = {
    description = "Syncs local scripts to Bitburner through the Remote API";
    homepage = "https://github.com/CTNOriginals/BitburnerGoFilesync";
    license = lib.licenses.mit;
    mainProgram = "BitburnerGoFilesync";
  };
})
