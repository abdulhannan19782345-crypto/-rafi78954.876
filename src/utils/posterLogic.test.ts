import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AD_POSTER_PRESETS,
  POSTER_ASPECT_SPECS,
  buildAdSocialCaption,
  createDefaultPosterConfig,
  sanitizePosterPayload,
} from './posterLogic';

test('AD_POSTER_PRESETS provides 4 valid distinct ad presets', () => {
  assert.equal(AD_POSTER_PRESETS.length, 4);
  const templateIds = new Set(AD_POSTER_PRESETS.map((p) => p.config.templateId));
  assert.equal(templateIds.size, 4);
});

test('POSTER_ASPECT_SPECS defines accurate dimensions for 4:5, 1:1, and 9:16', () => {
  assert.deepEqual(
    { w: POSTER_ASPECT_SPECS.portrait.width, h: POSTER_ASPECT_SPECS.portrait.height },
    { w: 1080, h: 1350 },
  );
  assert.deepEqual(
    { w: POSTER_ASPECT_SPECS.square.width, h: POSTER_ASPECT_SPECS.square.height },
    { w: 1080, h: 1080 },
  );
  assert.deepEqual(
    { w: POSTER_ASPECT_SPECS.story.width, h: POSTER_ASPECT_SPECS.story.height },
    { w: 1080, h: 1920 },
  );
});

test('sanitizePosterPayload validates designName and falls back invalid enums cleanly', () => {
  const invalid = sanitizePosterPayload({ designName: 'A' });
  assert.equal(invalid.ok, false);

  const valid = sanitizePosterPayload({
    ...createDefaultPosterConfig(),
    designName: '  সপ্তম শ্রেণি বিজ্ঞাপন  ',
    templateId: 'unknown-template',
    aspectRatio: 'story',
    paletteId: 'emerald-mint',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.designName, 'সপ্তম শ্রেণি বিজ্ঞাপন');
    assert.equal(valid.data.templateId, 'royal-classic');
    assert.equal(valid.data.aspectRatio, 'story');
    assert.equal(valid.data.paletteId, 'emerald-mint');
  }
});

test('buildAdSocialCaption embeds headline, bullets, teacher, and phone', () => {
  const config = createDefaultPosterConfig();
  const caption = buildAdSocialCaption(config);
  assert.ok(caption.includes(config.mainHeadline));
  assert.ok(caption.includes(config.teacherName));
  assert.ok(caption.includes(config.contactPhone));
});
