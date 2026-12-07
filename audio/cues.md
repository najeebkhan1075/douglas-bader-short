# Sultana Steamboat - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 2,988,894 samples = 62.269 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-1.2 dBTP**, LRA 3.1 LU, max momentary -8.2 LUFS, max short-term -11.4 LUFS
- Stems: voice -13.7 LUFS, music -24.7 LUFS, sfx -31.2 LUFS (voice gain +5.83 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.2 dBTP): max gain reduction 4.70 dB, active (>0.1 dB) on 21.75 % of samples, >0.5 dB on 9.59 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.1 LUFS
  Loudness range:
    LRA:         3.1 LU
    Threshold: -34.2 LUFS
    LRA low:   -15.7 LUFS
    LRA high:  -12.6 LUFS
  True peak:
    Peak:       -1.2 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook | 0.00-9.46 | -12.9 | -22.4 | -43.1 | -22.4 | 9.5 | 10.0 | 5.8 |
| setting | 9.46-20.64 | -14.2 | -24.7 | -30.6 | -23.8 | 9.6 | 10.1 | 4.9 |
| action | 20.64-24.21 | -14.1 | -26.2 | -43.7 | -26.6 | 12.4 | 27.7 | 10.7 |
| burst (dropout) | 24.21-31.94 | -13.4 | -24.5 | -28.0 | -25.0 | 11.6 | 12.2 | 4.7 |
| return | 31.94-48.72 | -13.3 | -25.3 | -35.0 | -24.9 | 11.6 | 10.9 | 5.4 |
| bowl | 48.72-53.46 | -14.3 | -25.9 | -29.0 | -24.9 | 10.5 | 9.3 | 5.7 |
| consequence | 53.46-57.23 | -16.5 | -27.0 | -41.7 | -26.8 | 10.3 | 8.8 | 5.8 |
| callback | 57.23-62.27 | -13.7 | -25.1 | -38.1 | -25.7 | 12.0 | 16.3 | 4.1 |

## Music map (original march, Bb major, 120 bpm: quarter note = footfall)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -9.5, setting -10.5, action -10.0, return -12.0, bowl -11.5, consequence -10.5, callback -11.0. Applied section gains (dB): hook -9.6, setting -8.7, action -6.8, return -8.5, bowl -9.0, consequence -11.9, callback -6.5, dropout -6.8.

Rides (music only, dB): 5.90-6.50 s -3.0, 23.70-24.30 s -4.0, 58.20-59.10 s -3.0 - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: theme A1-A2 tutti, 7 whistlers, tuba/after-beats/snare; snare fill 3.0-3.95 under 'killed eight people.' |
| 6.90 | 207 | setting: theme A1-A2 light (glock + fife, tuba on 1/3, horns on 2/4, light snare) |
| 8.40 | 252 | full band: theme A3-A4 (cymbal) under the great vat holding thousands of barrels of porter |
| 16.00 | 480 | action: soft oompah as Crick watches the hoop, snare roll crescendo into the dead stop |
| 18.10 | 543 | DEAD STOP on the burst - music silent through the burst, the wave and the deadpan |
| 42.35 | 1270 | warm return: pad Bb - Eb/Bb - Bb - F7, soft low brass, vibes on 'Luckily, the brewery survived...' |
| 54.50 | 1635 | balloon: music-box theme A1 over the balloon analogy |
| 57.00 | 1710 | consequence: march returns soft, 6 whistlers, theme A1-A2 |
| 63.40 | 1902 | callback: relaxed swung version, laid-back vibes melody, walking pizzicato bass, brushes |
| 67.20 | 2016 | final Bb chord on 'drowned in beer', rings out, faded to silence at 67.60 |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -13.7 LUFS integrated).

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_farm (bed, integrated) | forest town air: breeze, river, distant birds (hook-setting) | -29 | -29.0 | -42.7 | +0.00 |
| 2 | 9.460 | 283.8 | family_murmur | dock crowd murmur | -10 | -16.0 | -29.8 | +0.00 |
| 3 | 16.710 | 501.3 | warning_clank | waiting ship: metal clank on dock | -7 | -13.0 | -26.7 | +0.00 |
| 4 | 24.212 | 726.4 | amb_blast (bed, integrated) | typhoon wind and sea rumble bed | -18 | -18.0 | -31.7 | +0.00 |
| 5 | 24.212 | 726.4 | fall_whistle | great wave whoosh | -6 | -12.0 | -25.7 | +0.00 |
| 6 | 27.781 | 833.4 | exploded_hit | aircraft swept, metal clank | -6 | -12.0 | -25.7 | +0.00 |
| 7 | 27.781 | 833.4 | impact_boom | capsize wave, then quiet | -12 | -18.0 | -31.7 | +0.00 |
| 8 | 27.781 | 833.4 | release_clank | capsizing wave crash | -10 | -16.0 | -29.7 | +0.00 |
| 9 | 29.281 | 878.4 | house_wreck | carrier deck wave | -5 | -11.0 | -24.7 | +0.00 |
| 10 | 31.938 | 958.1 | amb_farm2 (bed, integrated) | quiet river returns (deadpan-analogy-callback) | -30 | -30.0 | -43.7 | +0.00 |
| 11 | 31.938 | 958.1 | chickens_gone | hushed dock murmur | -13 | -19.0 | -33.0 | +0.00 |
| 12 | 34.388 | 1031.6 | doors_smash | seawater pumped into tanks | -5 | -11.0 | -24.7 | +0.00 |
| 13 | 37.425 | 1122.8 | cat_bell | bathtub bottle clink | -16 | -22.0 | -35.7 | +0.20 |
| 14 | 37.425 | 1122.8 | hands_strain | wind strain whoosh | -10 | -16.0 | -29.7 | +0.00 |
| 15 | 37.425 | 1122.8 | squeeze_creak | hull timbers creak | -9 | -15.0 | -28.7 | +0.00 |
| 16 | 48.720 | 1461.6 | empty_swell | bathtub water swell | -10 | -16.0 | -29.7 | +0.00 |
| 17 | 49.720 | 1491.6 | empty_pop | bottle settling soft pop | -5 | -11.0 | -24.7 | +0.00 |
| 18 | 53.464 | 1603.9 | survived_clank | memorial quiet clanks | -11 | -17.0 | -30.7 | +0.00 |
| 19 | 57.229 | 1716.9 | crater_steps | footsteps by memorial | -16 | -22.0 | -35.7 | +0.00 |
| 20 | 58.029 | 1740.9 | theatre_step | quiet footstep 2/3 by the crater | -16 | -22.0 | -35.7 | +0.20 |
| 21 | 58.829 | 1764.9 | theatre_step | quiet footstep 3/3 by the crater | -16 | -22.0 | -35.7 | +0.00 |
| 22 | 61.369 | 1841.1 | final_chime | soft triangle chime on the final chord | -12 | -18.0 | -31.7 | +0.30 |
