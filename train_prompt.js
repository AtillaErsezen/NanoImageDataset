// Builds the prompt on the analysis page that asks a coding agent for a Python script: download a YOLO model,
// load this dataset and train the model on it. No DOM or chrome.* calls here, so test_train_prompt.js can run it in Node.

// [value, label] per option; the first one is the default
const TRAIN_OPTIONS = {
    model: [
        ['latest', 'Latest (YOLO26 today)'],
        ['yolo26', 'YOLO26'],
        ['yolo11', 'YOLO11'],
        ['yolov8', 'YOLOv8'],
    ],
    size: [
        ['n', 'Nano (fastest)'],
        ['s', 'Small'],
        ['m', 'Medium'],
        ['l', 'Large'],
        ['x', 'Extra large (most accurate)'],
    ],
    split: [
        ['70-15-15', 'Train 70 / val 15 / test 15'],
        ['80-10-10', 'Train 80 / val 10 / test 10'],
        ['80-0-20', 'Train 80 / test 20 (no val)'],
        ['70-0-30', 'Train 70 / test 30 (no val)'],
    ],
    platform: [
        ['kaggle', 'Kaggle notebook'],
        ['colab', 'Google Colab'],
        ['cuda', 'My computer, NVIDIA GPU'],
        ['mps', 'My computer, Apple Silicon Mac'],
        ['cpu', 'My computer, CPU only'],
    ],
    task: [
        ['classify', 'Classification'],
        ['detect', 'Object detection'],
        ['segment', 'Instance segmentation'],
    ],
};

// Checkbox options, off by default
const TRAIN_TOGGLES = { suggestions: 'Include improvement suggestions' };

const TRAIN_DEFAULTS = {
    ...Object.fromEntries(Object.entries(TRAIN_OPTIONS).map(([key, list]) => [key, list[0][0]])),
    ...Object.fromEntries(Object.keys(TRAIN_TOGGLES).map(key => [key, false])),
};

const TASKS = {
    classify: { name: 'image classification', weights: '-cls', imgsz: 224, metrics: 'top-1 and top-5 accuracy, and per-class accuracy' },
    detect: { name: 'object detection', weights: '', imgsz: 640, metrics: 'precision, recall, mAP50 and mAP50-95, overall and per class' },
    segment: { name: 'instance segmentation', weights: '-seg', imgsz: 640, metrics: 'box and mask mAP50 and mAP50-95, overall and per class' },
};

const FAMILIES = { yolo26: 'YOLO26', yolo11: 'YOLO11', yolov8: 'YOLOv8' };
const SIZE_NAMES = { n: 'nano', s: 'small', m: 'medium', l: 'large', x: 'extra large' };

function modelLines(o) {
    const task = TASKS[o.task];
    const file = (family) => `${family}${o.size}${task.weights}.pt`;
    const which = o.model === 'latest'
        ? `the newest Ultralytics YOLO release that has pretrained ${task.name} weights. When I wrote this it was YOLO26 ` +
          `(\`${file('yolo26')}\`); check the Ultralytics docs and use a newer one if there is one`
        : `${FAMILIES[o.model]} (\`${file(o.model)}\`)`;
    return [
        `- Task: ${task.name}.`,
        `- Model: ${which}. Size: ${SIZE_NAMES[o.size]} (\`${o.size}\`).`,
        '- Start from the pretrained weights and let Ultralytics download them. Install with `pip install -U ultralytics`.',
    ];
}

function labelLines(o) {
    if (o.task === 'classify') return [];
    const shape = o.task === 'detect' ? 'bounding boxes' : 'segmentation masks';
    const format = o.task === 'detect' ? 'class index and normalized x-center, y-center, width, height' : 'class index and the normalized mask polygon';
    return [
        '',
        '## Labels',
        `The dataset has class folders only, no ${shape}. Make them automatically, before the split:`,
        `1. Run the open-vocabulary YOLOE model (newest version; check the Ultralytics docs for its weights) on each image, ` +
        'with the class names as text prompts (`_` replaced by spaces).',
        `2. Keep only the ${shape} for the image's own class, with confidence 0.25 or higher (make this a setting). ` +
        `Write them as YOLO label files: ${format}.`,
        '3. Leave out images where nothing is found, and print how many there are per class.',
        '4. Save about 20 images with the labels drawn on them in a `label_check` folder, so I can check the automatic labels ' +
        'before I trust the results.',
        '5. After the split, write the `data.yaml` that Ultralytics needs: the split folders and the class names, in the order of the class indexes.',
    ];
}

function splitLines(o) {
    const [train, val, test] = o.split.split('-').map(Number);
    const parts = val ? `train ${train}%, val ${val}%, test ${test}%` : `train ${train}%, test ${test}%, no validation split`;
    const folders = val ? 'train, val and test' : 'train and test';
    const lines = [
        `1. Split each class separately (stratified), with a fixed seed (42): ${parts}. Each class must have at least one ` +
        'image in each split; warn about classes with fewer than 10 images.',
        `2. Copy (don't move) the images into a new folder, in the ${folders} layout that Ultralytics expects for ` +
        `${TASKS[o.task].name}. Save every image as an RGB JPEG. Never change or delete the original folders.`,
        '3. Print a table of the images per class in each split.',
    ];
    const training = val
        ? '- Validate on the val split during training; it picks `best.pt` and stops training early.'
        : '- There is no val split, so give the test split to Ultralytics as the validation set. Say in a comment and in ' +
          "the final output that the test score is then not independent: it picked `best.pt`.";
    return { lines, training };
}

const PLATFORMS = {
    kaggle: (root) => [
        '## Platform: Kaggle notebook',
        `- I zip the class folders and upload them as a Kaggle dataset. Find them under \`/kaggle/input/\`: look for the folder ` +
        'that holds the class folders listed above.',
        '- `/kaggle/input` is read-only: write the split, the labels and the training runs to `/kaggle/working/`.',
        '- Use the GPU (`device=0`). If there is no GPU, print that I must set Settings → Accelerator to a GPU, then continue on the CPU.',
        '- The notebook needs Internet on (Settings → Internet) for pip and the weights. Say this at the top.',
        '- At the end, zip `best.pt` and the results in `/kaggle/working/` so I can download them.',
        '- Give the script as one notebook cell, or as `%%writefile train_yolo.py` plus `!python train_yolo.py`.',
    ],
    colab: () => [
        '## Platform: Google Colab',
        '- I zip the class folders and put the zip in my Google Drive. Mount Drive, take the zip path as a setting ' +
        '(default `/content/drive/MyDrive/dataset.zip`), unzip it to `/content/dataset` and find the folder that holds the class folders.',
        '- Use the GPU (`device=0`). If there is no GPU, print that I must choose Runtime → Change runtime type → GPU, then continue on the CPU.',
        '- Copy `best.pt` and the results back to Drive at the end: the Colab disk is deleted when the session ends.',
        '- Give the script as one notebook cell, or as `%%writefile train_yolo.py` plus `!python train_yolo.py`.',
    ],
    cuda: (root) => [
        '## Platform: my computer, NVIDIA GPU',
        '- Use `device=0`. If `torch.cuda.is_available()` is False, print how to install the CUDA build of PyTorch and stop.',
        ...localLines(root),
    ],
    mps: (root) => [
        '## Platform: my computer, Apple Silicon Mac',
        '- Use `device="mps"`. If `torch.backends.mps.is_available()` is False, print why and continue on the CPU. ' +
        'Set `PYTORCH_ENABLE_MPS_FALLBACK=1` so operations that MPS lacks run on the CPU.',
        ...localLines(root),
    ],
    cpu: (root) => [
        '## Platform: my computer, CPU only',
        '- Use `device="cpu"`. Training on a CPU is slow: use 20 epochs by default and print the time each epoch takes.',
        ...localLines(root),
    ],
};

// Fewer images than this per class is flagged as small (a rough rule of thumb for fine-tuning)
const SMALL_CLASS = 100;

const AUGMENT = {
    classify: '`fliplr`, `hsv_h` / `hsv_s` / `hsv_v`, `scale`, `erasing` and `auto_augment`',
    detect: '`mosaic`, `mixup`, `fliplr`, `degrees`, `translate`, `scale` and `hsv_h` / `hsv_s` / `hsv_v`',
    segment: '`mosaic`, `copy_paste`, `fliplr`, `degrees`, `translate`, `scale` and `hsv_h` / `hsv_s` / `hsv_v`',
};

const listNames = (names) => names.map(n => `\`${n}\``).join(', ').replace(/, ([^,]*)$/, ' and $1');

// Ways to make the dataset fit the task better, specific to the task and to this dataset
function suggestionLines(o, classes) {
    const largest = Math.max(...classes.map(([, count]) => count));
    const behind = classes.filter(([, count]) => count * 1.5 <= largest).map(([name]) => name);
    const small = classes.filter(([, count]) => count < SMALL_CLASS).map(([name]) => name);
    return [
        '',
        '## Suggestions to improve the dataset',
        'Steps 1, 3 and 4 change the train split only, after the split: val and test keep the original images, so their ' +
        'scores stay honest. Make each step a setting that can be turned off, and say in your answer which ones you used.',
        `1. Augmentation: set Ultralytics' training augmentation arguments for ${TASKS[o.task].name} on purpose, such as ` +
        `${AUGMENT[o.task]} (check the docs for the current names and defaults). Turn horizontal flips off if a class ` +
        'depends on left and right, such as text or signs.',
        o.task === 'classify'
            ? '2. Padding: pad each image to a square with a neutral grey border before resizing, so the object is not cropped ' +
              'off (Ultralytics otherwise crops non-square images for classification). Do this for every split, and the ' +
              'same when predicting new images, so all images are prepared alike.'
            : '2. Padding: keep the letterbox padding Ultralytics uses (`rect=False` for training), so objects are not ' +
              'stretched; check that the labels still match after any resizing.',
        '3. Noise: Google Images results are mostly clean, sharp photos. Make one extra copy of some train images with ' +
        'light Gaussian noise, a slight blur or strong JPEG compression (Pillow), so the model also copes with poor ' +
        'photos. ' + (o.task === 'classify' ? 'Keep each copy in its own class folder.'
            : 'Copy the label file with each copy; these changes do not move the objects.'),
        behind.length
            ? `4. Balance: ${listNames(behind)} ${behind.length > 1 ? 'have' : 'has'} far fewer images than the largest class. ` +
              `Give ${behind.length > 1 ? 'them' : 'it'} extra augmented copies (step 3) until ${behind.length > 1 ? 'each has' : 'it has'} ` +
              'at least two thirds of the largest class; never drop images from the large classes.'
            : '4. Balance: the classes are balanced; keep them that way when you add copies.',
        o.task === 'classify'
            ? '5. Real use: if the model will also see images that belong to none of these classes, suggest an `other` ' +
              'class with varied images, so it does not force every image into a class.'
            : '5. Background: suggest adding about 10% background images with none of these objects and empty label ' +
              'files, so the model learns what is not an object.',
        'End your answer with a short **Dataset suggestions** list of what I should still do myself, with numbers' +
        (small.length ? `: at least collect more images for ${listNames(small)} (under ${SMALL_CLASS} images${small.length > 1 ? ' each' : ''}), ` +
            'with other search words, so the photos vary.' : ', such as collecting more varied images where results are weak.'),
    ];
}

function localLines(root) {
    return [
        `- Take the dataset folder as a command-line argument, default \`${root}\`.`,
        '- Write the split, the labels and the training runs next to the script, not into the dataset folder.',
        '- Give the commands to create a virtual environment, install the packages and run the script.',
    ];
}

// data: { root, classes: [[name, count], …] largest first, duplicates, broken, shared }
function buildTrainPrompt(options, data) {
    const o = { ...TRAIN_DEFAULTS, ...options };
    const task = TASKS[o.task];
    const total = data.classes.reduce((sum, [, count]) => sum + count, 0);
    const counts = data.classes.map(([, count]) => count);
    const imbalance = counts.length ? Math.max(...counts) / Math.min(...counts) : 1;
    const problems = [
        data.duplicates && `${data.duplicates} duplicate${data.duplicates > 1 ? 's' : ''}`,
        data.broken && `${data.broken} broken file${data.broken > 1 ? 's' : ''} (not images)`,
        data.shared && `${data.shared} image${data.shared > 1 ? 's' : ''} in more than one class`,
    ].filter(Boolean);
    const split = splitLines(o);
    const onMyComputer = o.platform === 'kaggle' || o.platform === 'colab';

    return [
        `Write one Python script, \`train_yolo.py\`, that downloads an Ultralytics YOLO model and trains it on my image dataset. ` +
        'Check the current Ultralytics docs before you write it. Give me the finished script and the commands to run it.',
        '',
        '## Dataset',
        '- One folder per class; the folder name is the class label. I built it with a Chrome extension from Google Images results.',
        `- ${onMyComputer ? 'On my computer it is in' : 'Location:'} \`${data.root}\`. Use only these class folders and ignore any other folder there:`,
        `  ${data.classes.map(([name, count]) => `${name} (${count})`).join(', ')}`,
        `- ${data.classes.length} class${data.classes.length > 1 ? 'es' : ''}, ${total} images.` +
        (imbalance >= 1.5 ? ` The classes are imbalanced: the largest is ${imbalance.toFixed(1)}x the smallest.` : ''),
        ...(o.task === 'classify' && data.classes.length < 2
            ? ['- There is only one class, and classification needs at least two. Stop with a clear message if there is still only one.']
            : []),
        ...(problems.length ? [`- My dataset check found ${problems.join(', ').replace(/, ([^,]*)$/, ' and $1')}. ` +
            'The clean-up below removes them.'] : []),
        '- File names do not show the class, and an extension can be wrong (a `.jpeg` file can hold PNG data). ' +
        'Recognize images by their content, not by their extension.',
        '',
        '## Model',
        ...modelLines(o),
        '',
        '## Clean-up',
        '1. Read every file in the class folders. Skip files that Pillow cannot open and verify, and print how many were skipped.',
        '2. Remove exact duplicates (same SHA-256), so one image cannot be in both train and test. If the same image is ' +
        'in more than one class, leave it out of all of them and print its paths: its label is not clear.',
        ...labelLines(o),
        '',
        '## Split',
        ...split.lines,
        '',
        '## Training',
        `- Put the settings at the top of the script, also as command-line options: epochs (${o.platform === 'cpu' ? 20 : 50}), ` +
        `image size (${task.imgsz}), batch size (auto), seed (42), early-stopping patience (10).`,
        split.training,
        ...(imbalance >= 1.5 ? ['- The classes are imbalanced, so print the results per class: a weak class must be visible.'] : []),
        `- After training, load \`best.pt\` and evaluate it once on the test split. Print ${task.metrics}.`,
        '- Print where `best.pt`, the plots and the confusion matrix are saved.',
        '',
        ...PLATFORMS[o.platform](data.root),
        '',
        '## Code',
        '- One file. Use the Python standard library, `ultralytics` and Pillow only.',
        '- Small, named functions. Comments only where the reason is not obvious.',
        '- Stop early with a clear message if the dataset folder is missing or a class has no images.',
        ...(o.suggestions ? suggestionLines(o, data.classes) : []),
    ].join('\n');
}

if (typeof module !== 'undefined') module.exports = { TRAIN_OPTIONS, TRAIN_TOGGLES, TRAIN_DEFAULTS, buildTrainPrompt };
