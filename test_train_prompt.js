// Tests for train_prompt.js. Run: node --test test_train_prompt.js
const test = require('node:test');
const assert = require('node:assert');
const { TRAIN_OPTIONS, TRAIN_TOGGLES, TRAIN_DEFAULTS, buildTrainPrompt } = require('./train_prompt.js');

const data = {
    root: '/home/me/Downloads',
    classes: [['golden_retriever', 60], ['cat', 40], ['red_apple', 12]],
    duplicates: 1, broken: 1, shared: 0,
};

test('defaults are the first option of each list, toggles off', () => {
    assert.deepStrictEqual(TRAIN_DEFAULTS, { model: 'latest', size: 'n', split: '70-15-15', platform: 'kaggle', task: 'classify', suggestions: false });
    assert.deepStrictEqual(TRAIN_TOGGLES, { suggestions: 'Include improvement suggestions' });
    assert.doesNotMatch(buildTrainPrompt({}, data), /## Suggestions/);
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
    const combos = keys.reduce((acc, key) => acc.flatMap(o => TRAIN_OPTIONS[key].map(([v]) => ({ ...o, [key]: v }))), [{}])
        .flatMap(o => [{ ...o, suggestions: false }, { ...o, suggestions: true }]);
    assert.strictEqual(combos.length, 4 * 5 * 4 * 5 * 3 * 2);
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

test('suggestions: last section, train split only, task-specific', () => {
    const p = buildTrainPrompt({ suggestions: true }, data);
    assert.match(p, /## Code\n[\s\S]*\n\n## Suggestions to improve the dataset\n/);
    assert.ok(p.indexOf('## Suggestions') > p.indexOf('## Code'), 'at the end');
    assert.match(p, /Steps 1, 3 and 4 change the train split only[^\n]*val and test keep the original images/);
    assert.match(p, /\n1\. Augmentation: [^\n]*`auto_augment`/);
    assert.match(p, /\n2\. Padding: pad each image to a square[^\n]*Do this for every split, and the same when predicting/);
    assert.match(p, /\n3\. Noise: [^\n]*Gaussian noise, a slight blur or strong JPEG compression/);
    assert.match(p, /\n4\. Balance: `cat` and `red_apple` have far fewer images[^\n]*Give them/);
    assert.match(p, /\n5\. Real use: [^\n]*`other` class/);
    assert.match(p, /collect more images for `golden_retriever`, `cat` and `red_apple` \(under 100 images each\)/);
    const det = buildTrainPrompt({ suggestions: true, task: 'detect' }, data);
    assert.match(det, /`mosaic`, `mixup`/);
    assert.match(det, /letterbox padding/);
    assert.match(det, /Copy the label file with each copy/);
    assert.match(det, /\n5\. Background: suggest adding about 10% background images/);
    assert.match(buildTrainPrompt({ suggestions: true, task: 'segment' }, data), /`copy_paste`/);
});

test('suggestions for a balanced dataset with big classes', () => {
    const big = { ...data, classes: [['cat', 300], ['dog', 250]] };
    const p = buildTrainPrompt({ suggestions: true }, big);
    assert.match(p, /4\. Balance: the classes are balanced/);
    assert.match(p, /such as collecting more varied images where results are weak\.$/);
    const three = buildTrainPrompt({ suggestions: true }, { ...data, classes: [['cat', 300], ['dog', 150], ['fox', 60]] });
    assert.match(three, /collect more images for `fox` \(under 100 images\), /);
    assert.match(three, /`dog` and `fox` have far fewer/);
    const one = buildTrainPrompt({ suggestions: true }, { ...data, classes: [['cat', 300], ['dog', 150]] });
    assert.match(one, /`dog` has far fewer images than the largest class\. Give it extra augmented copies \(step 3\) until it has/);
});
