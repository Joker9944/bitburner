{
  description = "Bitburner scripts";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-26.11";
    flake-utils.url = "github:numtide/flake-utils/main"; # cSpell:ignore numtide
    git-hooks = {
      url = "github:cachix/git-hooks.nix/master";
      inputs.nixpkgs.follows = "nixpkgs";
    };
  };

  outputs =
    {
      self,
      nixpkgs,
      flake-utils,
      git-hooks,
    }:
    flake-utils.lib.eachDefaultSystem (
      system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
        inherit (pkgs) lib;

        nodejs = pkgs.nodejs_24;

        nodeModules = pkgs.importNpmLock.buildNodeModules {
          npmRoot = lib.fileset.toSource {
            root = ./.;
            fileset = lib.fileset.unions [
              ./package.json
              ./package-lock.json
            ];
          };
          inherit nodejs;
        };

        nodeBin = name: "./node_modules/.bin/${name}";

        ideExcludes = [ "^\\.idea/" ];
      in
      {
        packages.bitburner-go-filesync = pkgs.callPackage ./nix/bitburner-go-filesync.nix { };

        devShells.default = pkgs.mkShell {
          name = "bitburner-dev";

          npmDeps = nodeModules;

          shellHook = ''
            linkNodeModulesHook
            ${self.checks.${system}.preCommitHooks.shellHook}
          '';

          packages = [
            nodejs
            pkgs.importNpmLock.linkNodeModulesHook
            self.packages.${system}.bitburner-go-filesync
          ]
          ++ self.checks.${system}.preCommitHooks.enabledPackages;
        };

        checks.preCommitHooks = git-hooks.lib.${system}.run {
          src = pkgs.runCommand "bitburner-src" { } ''
            cp -r ${./.} $out
            chmod -R u+w $out
            ln -s ${nodeModules}/node_modules $out/node_modules
          '';
          hooks = {
            # Files
            trim-trailing-whitespace = {
              enable = true;
              excludes = ideExcludes;
            };
            end-of-file-fixer = {
              enable = true;
              excludes = [ "^NetscriptDefinitions\\.d\\.ts$" ] ++ ideExcludes;
            };
            fix-byte-order-marker = {
              enable = true;
              excludes = ideExcludes;
            };
            mixed-line-endings = {
              enable = true;
              args = [ "--fix=lf" ];
              excludes = ideExcludes;
            };

            # Nix
            deadnix.enable = true;
            nil.enable = true;
            nixfmt.enable = true;
            statix.enable = true;

            # TypeScript
            eslint = {
              enable = true;
              settings = {
                binPath = nodeBin "eslint";
                extensions = "\\.(js|ts)$";
              };
            };
            prettier = {
              enable = true;
              settings.binPath = nodeBin "prettier";
              excludes = ideExcludes;
            };
            tsc = {
              enable = true;
              name = "tsc";
              entry = "${nodeBin "tsc"} --noEmit";
              files = "\\.ts$";
              pass_filenames = false;
              language = "system";
            };

            # Git
            conform.enable = true;
          };
        };

        formatter =
          let
            inherit (self.checks.${system}.preCommitHooks.config) package configFile;
          in
          pkgs.writeShellScriptBin "pre-commit-run" ''
            ${package}/bin/pre-commit run --all-files --config ${configFile}
          '';
      }
    );
}
