# Landmarks

MediaPipe Face Landmarker returns many normalized face landmarks. This MVP uses a small subset for simple geometric metrics and overlay connections.

The **Dense mesh points** overlay control draws every landmark returned for the current face as a small local-only canvas dot. Those dense points are visual references only; adding them to the overlay does not add new metrics, recognition, matching, demographic inference, or uploads.

## Mouth landmarks

- `0`: upper outer lip reference
- `13`: upper inner lip
- `14`: lower inner lip
- `17`: lower outer lip reference
- `61`: left mouth corner
- `291`: right mouth corner

## Eye landmarks

- `33`: left eye outer corner
- `133`: left eye inner corner
- `159`: left upper eyelid reference
- `145`: left lower eyelid reference
- `362`: right eye inner corner
- `263`: right eye outer corner
- `386`: right upper eyelid reference
- `374`: right lower eyelid reference

## Face oval and face bounds landmarks

- `9`: mid-brow / upper face reference used by rough scoring proxies
- `10`: upper forehead reference
- `152`: chin reference
- `234`: left cheek reference
- `454`: right cheek reference
- Additional face oval overlay points include `338`, `297`, `332`, `284`, `251`, `389`, `356`, `323`, `361`, `288`, `397`, `365`, `379`, `378`, `400`, `377`, `148`, `176`, `149`, `150`, `136`, `172`, `58`, `132`, `93`, `127`, `162`, `21`, `54`, `103`, `67`, and `109`.

## Nose landmarks

- `1`: nose tip reference
- `4`: central nose reference
- `6`: upper nose bridge reference
- `49`: left nose side reference
- `129`: left nose wing reference
- `279`: right nose side reference
- `358`: right nose wing reference
- `168`, `197`, `195`, `5`, `19`, `94`, `2`, and `164`: selected nose overlay references

## Brow and jaw landmarks

- `55`, `65`, `105`: approximate left eyebrow references
- `285`, `295`, `334`: approximate right eyebrow references
- `58`, `172`: approximate left jaw / mandible references
- `288`, `397`: approximate right jaw / mandible references

MediaPipe exposes many more landmarks than this repo uses. Add new landmark IDs to this document whenever new metrics depend on them.
