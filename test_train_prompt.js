// Tests for train_prompt.js. Run: node --test test_train_prompt.js
const test = require('node:test');
const assert = require('node:assert');
const { TRAIN_OPTIONS, TRAIN_DEFAULTS, buildTrainPrompt } = require('./train_prompt.js');

const data = {
    root: '/home/me/Downloads',
    classes: [['golden_retriever', 60], ['cat', 40], ['red_apple', 12]],
    duplicates: 1, broken: 1, shared: 0,
};

test('defaults are the first option of each list', () => {
    assert.deepStrictEqual(TRAIN_DEFAULTS, { model: 'latest', size: 'n', split: '70-15-15', platform: 'kaggle', task: 'classify' });
});

test('default prompt holds the dataset, the latest model and the split', () => {
    const p = buildTrainPrompt({}, data);
    assert.match(p, /golden_retriever \(60\), cat \(40\), red_apple \(12\)/);
    assert.match(p, /3 classes, 112 images\. The classes are imbalanced: the largest is 5\.0x the smallest\./);
    assert.match(p, /found 1 duplicate and 1 broken file \(not images\)\./);
    assert.match(p, /newest Ultralytics YOLO release .* YOLO26 \(`yolo26n-cls\.pt`\)/);
    assert.match(p, /train 70%, val 15%, test 15%/);
    assert.match(p, /## Platform: Kaggle notebook/);
    assert.match(p, /On my computer it is in `\/home\/me\/Downloads`/);
    assert.doesNotMatch(p, /## Labels/);
    assert.match(p, /## Clean-up\n1\. [\s\S]*\n2\. [\s\S]*## Split\n1\. [\s\S]*\n2\. [\s\S]*\n3\. /);
    assert.doesNotMatch(p, /undefined|NaN/);
});

test('every combination builds without gaps', () => {
    const keys = Object.keys(TRAIN_OPTIONS);
    const combos = keys.reduce((acc, key) => acc.flatMap(o => TRAIN_OPTIONS[key].map(([v]) => ({ ...o, [key]: v }))), [{}]);
    assert.strictEqual(combos.length, 4 * 5 * 4 * 5 * 3);
    for (const o of combos) {
        const p = buildTrainPrompt(o, data);
        assert.doesNotMatch(p, /undefined|NaN|\[object/, JSON.stringify(o));
    }
});

test('a fixed model, size and task give its weight file', () => {
    assert.match(buildTrainPrompt({ model: 'yolo11', size: 'm', task: 'detect' }, data), /YOLO11 \(`yolo11m\.pt`\)/);
    assert.match(buildTrainPrompt({ model: 'yolov8', size: 'x', task: 'segment' }, data), /YOLOv8 \(`yolov8x-seg\.pt`\)/);
    assert.match(buildTrainPrompt({ model: 'yolo26', size: 's' }, data), /YOLO26 \(`yolo26s-cls\.pt`\)/);
});

test('detection and segmentation make labels with YOLOE', () => {
    const det = buildTrainPrompt({ task: 'detect' }, data);
    assert.match(det, /## Clean-up[\s\S]*## Labels\nThe dataset has class folders only, no bounding boxes[\s\S]*## Split/);
    assert.match(det, /YOLOE/);
    assert.match(det, /image size \(640\)/);
    assert.match(buildTrainPrompt({ task: 'segment' }, data), /no segmentation masks/);
});

test('a split without val uses the test split for validation and says so', () => {
    const p = buildTrainPrompt({ split: '80-0-20' }, data);
    assert.match(p, /train 80%, test 20%, no validation split/);
    assert.match(p, /give the test split to Ultralytics as the validation set/);
    assert.doesNotMatch(p, /val 0%/);
});

test('platforms', () => {
    assert.match(buildTrainPrompt({ platform: 'colab' }, data), /Mount Drive/);
    assert.match(buildTrainPrompt({ platform: 'cuda' }, data), /device=0`[^\n]*\n- Take the dataset folder as a command-line argument, default `\/home\/me\/Downloads`/);
    assert.match(buildTrainPrompt({ platform: 'mps' }, data), /device="mps"/);
    assert.match(buildTrainPrompt({ platform: 'cpu' }, data), /epochs \(20\)/);
    assert.match(buildTrainPrompt({ platform: 'cpu' }, data), /^Location: |- Location: `\/home\/me\/Downloads`/m);
});

test('problems are listed with "and"', () => {
    assert.match(buildTrainPrompt({}, { ...data, broken: 2, shared: 3 }),
        /found 1 duplicate, 2 broken files \(not images\) and 3 images in more than one class\./);
});

test('balanced, clean, one-class dataset', () => {
    const one = { root: 'C:\\Users\\me\\Downloads', classes: [['cat', 10]], duplicates: 0, broken: 0, shared: 0 };
    const p = buildTrainPrompt({}, one);
    assert.match(p, /1 class, 10 images\.\n/);
    assert.doesNotMatch(p, /imbalanced|dataset check found/);
    assert.match(p, /only one class, and classification needs at least two/);
    assert.doesNotMatch(buildTrainPrompt({ task: 'detect' }, one), /only one class/);
});
