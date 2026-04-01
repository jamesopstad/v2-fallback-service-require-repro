# Workerd configuration that uses the V2 fallback service protocol.
#
# The new_module_registry compatibility flag enables the new module registry,
# which uses the V2 protocol (POST with JSON body) for fallback service requests.

using Workerd = import "/workerd/workerd.capnp";

const config :Workerd.Config = (
  services = [
    (name = "main", worker = .mainWorker),
  ],
  sockets = [
    (name = "http", address = "*:8080", http = (), service = "main"),
  ],
);

const mainWorker :Workerd.Worker = (
  modules = [
    (name = "worker.js", esModule = embed "worker.js"),
  ],
  compatibilityDate = "2026-04-01",
  compatibilityFlags = [
    # This flag enables the new module registry, which uses V2 fallback protocol
    "new_module_registry",
    "nodejs_compat",
  ],
  # Point to the fallback service running on localhost:8888
  moduleFallback = "localhost:8888",
);
