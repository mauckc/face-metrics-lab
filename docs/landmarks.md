# Landmarks

MediaPipe Face Landmarker returns many normalized face landmarks. This MVP uses a small subset for simple geometric metrics and overlay connections.

## Mouth landmarks

- `13`: upper inner lip
- `14`: lower inner lip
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

- `10`: upper forehead reference
- `152`: chin reference
- `234`: left cheek reference
- `454`: right cheek reference
- Additional face oval overlay points include `338`, `297`, `332`, `284`, `251`, `389`, `356`, `323`, `361`, `288`, `397`, `365`, `379`, `378`, `400`, `377`, `148`, `176`, `149`, `150`, `136`, `172`, `58`, `132`, `93`, `127`, `162`, `21`, `54`, `103`, `67`, and `109`.

## Nose landmarks

- `1`: nose tip reference
- `4`: central nose reference
- `6`: upper nose bridge reference
- `168`, `197`, `195`, `5`, `19`, `94`, `2`, and `164`: selected nose overlay references

MediaPipe exposes many more landmarks than this repo uses. Add new landmark IDs to this document whenever new metrics depend on them.
