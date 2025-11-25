const AppState = {
    sets: new Map(),
    nextSetId: 1,
    universalSets: {
        'ℕ': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        '𝕎': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        'ℤ': [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5],
        'ℚ': [0.5, 1.5, 2.5, 3.5, 0.333, 0.666, 0.25, 1, 2, 3],
        'ℝ': [1, 1.5, 2, 2.5, 3, Math.PI, Math.E, 0.5, 2.7],
        'ℚ′': [Math.PI, Math.E, Math.sqrt(2), Math.sqrt(3), Math.sqrt(5)]
    }
};

// سیستم ردیابی input فعال
const InputTracker = {
    activeInput: null,
    
    init() {
        document.addEventListener('focusin', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                this.activeInput = e.target;
            }
        });
    },
    
    getActiveInput() {
        const trulyActive = document.activeElement;
        if (trulyActive && (trulyActive.tagName === "INPUT" || trulyActive.tagName === "TEXTAREA")) {
            this.activeInput = trulyActive;
            return trulyActive;
        }
        return this.activeInput;
    }
};

// مدیریت ذخیره‌سازی
const StorageManager = {
    saveState() {
        try {
            const stateToSave = {
                sets: Array.from(AppState.sets.entries()),
                nextSetId: AppState.nextSetId
            };
            localStorage.setItem('setLabState', JSON.stringify(stateToSave));
            console.log('✅ وضعیت ذخیره شد:', stateToSave);
        } catch (error) {
            console.error('خطا در ذخیره‌سازی:', error);
        }
    },
    
    loadState() {
        try {
            const saved = localStorage.getItem('setLabState');
            if (saved) {
                const state = JSON.parse(saved);
                AppState.sets = new Map(state.sets);
                AppState.nextSetId = state.nextSetId;
                console.log('✅ وضعیت بازیابی شد:', state);
                return true;
            }
        } catch (error) {
            console.error('خطا در بارگذاری:', error);
        }
        return false;
    }
};

// مدیریت کیبورد هوشمند
const SmartKeyboard = {
    isOpen: false,
    
    init() {
        this.setupEventListeners();
    },
    
    setupEventListeners() {
        document.getElementById('kbBtn').addEventListener('click', () => this.toggle());
        document.querySelector('.btn-close-kb').addEventListener('click', () => this.hide());
        
        document.querySelectorAll('.btn-keyboard[data-symbol]').forEach(button => {
            button.addEventListener('click', (e) => {
                const symbol = e.target.getAttribute('data-symbol');
                this.insertSymbol(symbol);
            });
        });
    },
    
    toggle() {
        if (this.isOpen) {
            this.hide();
        } else {
            this.show();
        }
    },
    
    show() {
        const keyboard = document.getElementById('keyboard');
        const body = document.body;
        keyboard.classList.add('show');
        body.classList.add('keyboard-open');
        this.isOpen = true;
    },
    
    hide() {
        const keyboard = document.getElementById('keyboard');
        const body = document.body;
        keyboard.classList.remove('show');
        body.classList.remove('keyboard-open');
        this.isOpen = false;
    },
    
    insertSymbol(symbol) {
        let activeInput = InputTracker.getActiveInput();
        if (!activeInput) {
            // اگر input فعال نیست، اولین input صفحه رو پیدا کن
            const firstInput = document.querySelector('input, textarea');
            if (firstInput) {
                firstInput.focus();
                activeInput = firstInput;
            } else {
                showMessage('لطفاً ابتدا یک فیلد ورودی را انتخاب کنید', 'warning');
                return;
            }
        }
        
        if (symbol === 'backspace') {
            this.backspace();
            return;
        }
        
        if (symbol === ' ') {
            symbol = ' ';
        }
        
        const start = activeInput.selectionStart;
        const end = activeInput.selectionEnd;
        const currentValue = activeInput.value;
        
        activeInput.value = currentValue.substring(0, start) + symbol + currentValue.substring(end);
        const newPosition = start + symbol.length;
        activeInput.setSelectionRange(newPosition, newPosition);
        activeInput.focus();
        activeInput.dispatchEvent(new Event('input', { bubbles: true }));
    },
    
    backspace() {
        let activeInput = InputTracker.getActiveInput();
        if (!activeInput) return;
        
        const start = activeInput.selectionStart;
        const end = activeInput.selectionEnd;
        const value = activeInput.value;
        
        if (start === end && start > 0) {
            activeInput.value = value.substring(0, start - 1) + value.substring(end);
            activeInput.setSelectionRange(start - 1, start - 1);
        } else if (start !== end) {
            activeInput.value = value.substring(0, start) + value.substring(end);
            activeInput.setSelectionRange(start, start);
        }
        activeInput.focus();
    }
};

// راه‌اندازی برنامه
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 برنامه در حال راه‌اندازی...');
    if (StorageManager.loadState()) {
        showMessage('داده‌های قبلی بازیابی شد', 'success', 3000);
    }
    
    InputTracker.init();
    SmartKeyboard.init();
    
    document.getElementById('startBtn').addEventListener('click', start);
    document.getElementById('showSetsBtn').addEventListener('click', showAllSets);
    document.getElementById('addSetBtn').addEventListener('click', addNewSet);
    document.getElementById('debugBtn').addEventListener('click', debugAppState);
    
    start();
});

// شروع برنامه
function start() {
    AppState.sets.clear();
    AppState.nextSetId = 1;
    StorageManager.saveState();
    showMainMenu();
}

function showMainMenu() {
    document.getElementById("step").innerHTML = `
        <div class="step-container">
            <h3>منوی اصلی آزمایشگاه مجموعه‌ها</h3>
            <p>تعداد مجموعه‌های موجود: <strong>${AppState.sets.size}</strong></p>
            <p>لطفاً عملیات مورد نظر را انتخاب کنید:</p>
            <div class="operations-grid">
                <button onclick="addNewSet()" class="btn-operation">➕ ایجاد مجموعه جدید</button>
                <button onclick="showAllSets()" class="btn-operation">📋 نمایش همه مجموعه‌ها</button>
                <button onclick="showSetOperations()" class="btn-operation">🧮 عملیات روی مجموعه‌ها</button>
                <button onclick="checkMembership()" class="btn-operation">🔍 بررسی عضویت</button>
                <button onclick="checkSubsets()" class="btn-operation">📊 بررسی زیرمجموعه‌ها</button>
                <button onclick="showUniversalSets()" class="btn-operation">🌍 مجموعه‌های جهانی</button>
                <button onclick="showVisualizations()" class="btn-operation">📈 نمایش گرافیکی</button>
            </div>
        </div>
    `;
}

function addNewSet() {
    document.getElementById("step").innerHTML = `
        <div class="step-container">
            <h3>ایجاد مجموعه جدید</h3>
            <p>تعداد مجموعه‌های موجود: <strong>${AppState.sets.size}</strong></p>
            <p>لطفاً نوع ورودی مجموعه را انتخاب کنید:</p>
            
            <div class="input-type-selector">
                <button onclick="showSymbolicInput()" class="btn-type">
                    <strong>روش نمادین</strong><br>
                    <small>مثال: { x | x ∈ ℕ , 3 ≤ x ≤ 8 }</small>
                </button>
                
                <button onclick="showVerbalInput()" class="btn-type">
                    <strong>حالت کلامی</strong><br>
                    <small>مثال: اعداد فرد بین ۱ تا ۱۰</small>
                </button>
                
                <button onclick="showNormalInput()" class="btn-type">
                    <strong>حالت عادی</strong><br>
                    <small>مثال: 1,2,3,4,5</small>
                </button>
            </div>
            
            <div class="button-group">
                <button onclick="showMainMenu()" class="btn btn-secondary">🔙 بازگشت</button>
            </div>
        </div>
    `;
}

function showSymbolicInput() {
    document.getElementById("step").innerHTML = `
        <div class="step-container">
            <h3>📐 ایجاد مجموعه با روش نمادین</h3>
            <p>مجموعه را به صورت نمادین ریاضی وارد کنید:</p>
            
            <div class="form-group">
                <label class="form-label">نام مجموعه:</label>
                <input type="text" id="setName" class="form-input" placeholder="مثال: A, B, C, ...">
            </div>
            
            <div class="form-group">
                <label class="form-label">مجموعه نمادین:</label>
                <input type="text" id="setExpression" class="form-input" placeholder="مثال: { x | x ∈ ℕ , 3 ≤ x ≤ 8 }">
                <small>از کیبورد دستگاه برای تایپ حروف و از کیبورد ریاضی برای نمادها استفاده کنید</small>
            </div>
            
            <div class="examples">
                <strong>نمونه‌های روش نمادین:</strong>
                <ul>
                    <li>{ x | x ∈ ℕ , 3 ≤ x ≤ 8 }</li>
                    <li>{ x | x ∈ ℤ , x > 0 , x < 6 }</li>
                    <li>{ x | x = 2k , k ∈ ℕ , k ≤ 5 }</li>
                    <li>{ x | x ∈ ℕ , x فرد }</li>
                </ul>
            </div>
            
            <div class="button-group">
                <button onclick="saveSymbolicSet()" class="btn btn-success">💾 ذخیره مجموعه</button>
                <button onclick="addNewSet()" class="btn btn-secondary">🔙 بازگشت</button>
            </div>
        </div>
    `;
}

function showVerbalInput() {
    document.getElementById("step").innerHTML = `
        <div class="step-container">
            <h3>🗣️ ایجاد مجموعه با حالت کلامی</h3>
            <p>مجموعه را با توصیف کلامی وارد کنید:</p>
            
            <div class="form-group">
                <label class="form-label">نام مجموعه:</label>
                <input type="text" id="setName" class="form-input" placeholder="مثال: اعداد_فرد, اعداد_اول, ...">
            </div>
            
            <div class="form-group">
                <label class="form-label">توصیف مجموعه:</label>
                <textarea id="setDescription" class="form-input" rows="3" placeholder="مثال: اعداد طبیعی فرد بین ۱ تا ۱۰"></textarea>
            </div>
            
            <div class="examples">
                <strong>نمونه‌های حالت کلامی:</strong>
                <ul>
                    <li>اعداد طبیعی فرد بین ۱ تا ۱۰</li>
                    <li>اعداد اول کوچکتر از ۲۰</li>
                    <li>مضرب‌های ۳ بین ۱ تا ۳۰</li>
                    <li>اعداد زوج بین ۲ تا ۱۵</li>
                    <li>اعداد صحیح بین ۵ تا ۸</li>
                </ul>
            </div>
            
            <div class="button-group">
                <button onclick="saveVerbalSet()" class="btn btn-success">💾 ذخیره مجموعه</button>
                <button onclick="addNewSet()" class="btn btn-secondary">🔙 بازگشت</button>
            </div>
        </div>
    `;
}

function showNormalInput() {
    document.getElementById("step").innerHTML = `
        <div class="step-container">
            <h3>🔢 ایجاد مجموعه با حالت عادی</h3>
            <p>اعضای مجموعه را با کاما جدا کنید:</p>
            
            <div class="form-group">
                <label class="form-label">نام مجموعه:</label>
                <input type="text" id="setName" class="form-input" placeholder="مثال: A, B, C, ...">
            </div>
            
            <div class="form-group">
                <label class="form-label">اعضای مجموعه (با کاما جدا کنید):</label>
                <input type="text" id="setElements" class="form-input" placeholder="مثال: 1, 2, 3, 4, 5">
            </div>
            
            <div class="button-group">
                <button onclick="saveNormalSet()" class="btn btn-success">💾 ذخیره مجموعه</button>
                <button onclick="addNewSet()" class="btn btn-secondary">🔙 بازگشت</button>
            </div>
        </div>
    `;
}

// اعتبارسنجی
function validateSetName(name) {
    if (!name || name.trim() === '') {
        return 'نام مجموعه نمی‌تواند خالی باشد';
    }
    
    if (!/^[A-Za-zآ-ی][A-Za-zآ-ی0-9_]*$/.test(name)) {
        return 'نام مجموعه باید با حرف شروع شود و فقط شامل حروف، اعداد و زیرخط باشد';
    }
    
    if (AppState.sets.has(name)) {
        return `مجموعه با نام "${name}" از قبل وجود دارد`;
    }
    
    return null;
}

function saveSymbolicSet() {
    const nameInput = document.getElementById("setName");
    const expressionInput = document.getElementById("setExpression");
    
    const name = nameInput.value.trim();
    const expression = expressionInput.value.trim();
    
    const nameError = validateSetName(name);
    if (nameError) {
        showMessage(nameError, 'error');
        nameInput.focus();
        return;
    }
    
    if (!expression) {
        showMessage('لطفاً عبارت نمادین مجموعه را وارد کنید', 'error');
        expressionInput.focus();
        return;
    }
    
    const elements = parseSymbolicExpression(expression);
    
    AppState.sets.set(name, {
        type: 'symbolic',
        expression: expression,
        elements: elements,
        createdAt: new Date().toISOString()
    });
    
    StorageManager.saveState();
    showMessage(`✅ مجموعه نمادین "${name}" ذخیره شد\nاعضا: ${formatSet(elements)}`, 'success');
    showMainMenu();
}

function saveVerbalSet() {
    const nameInput = document.getElementById("setName");
    const descriptionInput = document.getElementById("setDescription");
    
    const name = nameInput.value.trim();
    const description = descriptionInput.value.trim();
    
    const nameError = validateSetName(name);
    if (nameError) {
        showMessage(nameError, 'error');
        nameInput.focus();
        return;
    }
    
    if (!description) {
        showMessage('لطفاً توصیف مجموعه را وارد کنید', 'error');
        descriptionInput.focus();
        return;
    }
    
    const elements = parseVerbalDescription(description);
    
    AppState.sets.set(name, {
        type: 'verbal',
        description: description,
        elements: elements,
        createdAt: new Date().toISOString()
    });
    
    StorageManager.saveState();
    showMessage(`✅ مجموعه کلامی "${name}" ذخیره شد\nاعضا: ${formatSet(elements)}`, 'success');
    showMainMenu();
}

function saveNormalSet() {
    const nameInput = document.getElementById("setName");
    const elementsInput = document.getElementById("setElements");
    
    const name = nameInput.value.trim();
    const elementsText = elementsInput.value.trim();
    
    const nameError = validateSetName(name);
    if (nameError) {
        showMessage(nameError, 'error');
        nameInput.focus();
        return;
    }
    
    if (!elementsText) {
        showMessage('لطفاً اعضای مجموعه را وارد کنید', 'error');
        elementsInput.focus();
        return;
    }
    
    const elements = parseSet(elementsText);
    
    AppState.sets.set(name, {
        type: 'normal',
        elements: elements,
        createdAt: new Date().toISOString()
    });
    
    StorageManager.saveState();
    showMessage(`✅ مجموعه "${name}" با ${elements.length} عضو ذخیره شد`, 'success');
    showMainMenu();
}

// توابع پردازش مجموعه‌ها - کاملاً بازنویسی شده
function parseVerbalDescription(description) {
    description = description.toLowerCase().trim();
    let result = [];

    // اعداد صحیح بین دو عدد
    if (description.includes('بین') && description.includes('تا')) {
        const numbers = description.match(/-?\d+/g);
        if (numbers && numbers.length >= 2) {
            const start = parseInt(numbers[0]);
            const end = parseInt(numbers[1]);
            if (description.includes('صحیح')) {
                result = generateIntegersBetween(start, end);
            } else {
                result = Array.from({length: end - start + 1}, (_, i) => start + i);
            }
        }
    }
    // اعداد فرد
    else if (description.includes('فرد')) {
        const numbers = description.match(/\d+/g);
        let start = 1, end = 10;
        if (numbers && numbers.length >= 2) {
            start = parseInt(numbers[0]);
            end = parseInt(numbers[1]);
        }
        result = generateOddNumbers(start, end);
    }
    // اعداد زوج
    else if (description.includes('زوج')) {
        const numbers = description.match(/\d+/g);
        let start = 2, end = 10;
        if (numbers && numbers.length >= 2) {
            start = parseInt(numbers[0]);
            end = parseInt(numbers[1]);
        }
        result = generateEvenNumbers(start, end);
    }
    // اعداد اول
    else if (description.includes('اول')) {
        const numbers = description.match(/\d+/g);
        let limit = 20;
        if (numbers && numbers.length > 0) {
            limit = parseInt(numbers[0]);
        }
        result = generatePrimeNumbers(limit);
    }
    // مضرب‌ها
    else if (description.includes('مضرب')) {
        const numbers = description.match(/\d+/g);
        if (numbers && numbers.length >= 1) {
            const multiple = parseInt(numbers[0]);
            let start = 1, end = 30;
            if (numbers.length >= 3) {
                start = parseInt(numbers[1]);
                end = parseInt(numbers[2]);
            }
            result = generateMultiples(multiple, start, end);
        }
    }
    // اگر هیچکدام مطابقت نداشت، سعی کن اعداد رو استخراج کنی
    else {
        const numbers = description.match(/-?\d+/g);
        if (numbers) {
            result = numbers.map(num => parseInt(num));
        } else {
            result = [1, 2, 3, 4, 5];
        }
    }
    
    return result;
}

// توابع کمکی برای تولید اعداد
function generateIntegersBetween(start, end) {
    const result = [];
    for (let i = Math.ceil(start); i <= Math.floor(end); i++) {
        result.push(i);
    }
    return result;
}

function generateOddNumbers(start, end) {
    const result = [];
    for (let i = start; i <= end; i++) {
        if (i % 2 === 1) result.push(i);
    }
    return result;
}

function generateEvenNumbers(start, end) {
    const result = [];
    for (let i = start; i <= end; i++) {
        if (i % 2 === 0) result.push(i);
    }
    return result;
}

function generatePrimeNumbers(limit) {
    const primes = [];
    for (let i = 2; i <= limit; i++) {
        let isPrime = true;
        for (let j = 2; j <= Math.sqrt(i); j++) {
            if (i % j === 0) {
                isPrime = false;
                break;
            }
        }
        if (isPrime) primes.push(i);
    }
    return primes;
}

function generateMultiples(multiple, start, end) {
    const result = [];
    for (let i = start; i <= end; i++) {
        if (i % multiple === 0) result.push(i);
    }
    return result;
}

function parseSymbolicExpression(expression) {
    try {
        if (typeof expression !== 'string' || !expression.trim()) {
            return [1, 2, 3, 4, 5]; // مقدار پیش‌فرض
        }
        
        // حذف فاصله‌ها
        const normalizedExpr = expression.replace(/\s/g, '');
        
        // بررسی ساختار {x|condition}
        if (normalizedExpr.startsWith('{') && normalizedExpr.includes('|') && normalizedExpr.endsWith('}')) {
            const content = normalizedExpr.slice(1, -1);
            const parts = content.split('|');
            
            if (parts.length === 2) {
                const variable = parts[0].trim();
                const conditions = parts[1].split(',');
                return generateSetFromConditions(variable, conditions);
            }
        }
        
        // اگر ساختار استاندارد نبود، سعی می‌کنیم به صورت معمولی تجزیه کنیم
        return parseSet(expression);
        
    } catch (error) {
        console.error('Error parsing symbolic expression:', error);
        showMessage(`خطا در تجزیه عبارت نمادین: ${error.message}`, 'error');
        return [1, 2, 3, 4, 5]; // مقدار پیش‌فرض در صورت خطا
    }
}

function generateSetFromConditions(variable, conditions) {
    let baseSet = [];
    let result = [];
    
    // پیدا کردن مجموعه پایه
    for (const condition of conditions) {
        const trimmedCondition = condition.trim();
        
        if (trimmedCondition.includes('∈')) {
            const parts = trimmedCondition.split('∈');
            if (parts.length === 2) {
                const universalSet = parts[1].trim();
                if (AppState.universalSets[universalSet]) {
                    baseSet = [...AppState.universalSets[universalSet]];
                    break;
                }
            }
        }
    }
    
    // اگر مجموعه پایه پیدا نشد، از اعداد 1 تا 20 استفاده کن
    if (baseSet.length === 0) {
        baseSet = Array.from({length: 20}, (_, i) => i + 1);
    }
    
    // اعمال شرایط
    result = [...baseSet];
    
    for (const condition of conditions) {
        const trimmedCondition = condition.trim();
        
        if (trimmedCondition.includes('∈')) {
            // قبلاً پردازش شده
            continue;
        }
        else if (trimmedCondition.includes('≤') || trimmedCondition.includes('≥') || 
                 trimmedCondition.includes('<') || trimmedCondition.includes('>')) {
            result = applyNumericCondition(result, trimmedCondition);
        }
        else if (trimmedCondition.includes('فرد')) {
            result = result.filter(x => x % 2 === 1);
        }
        else if (trimmedCondition.includes('زوج')) {
            result = result.filter(x => x % 2 === 0);
        }
        else if (trimmedCondition.includes('=')) {
            // شرط تساوی مانند x=2k
            result = applyEqualityCondition(result, trimmedCondition);
        }
    }
    
    return result.length > 0 ? result : [1, 2, 3, 4, 5];
}

function applyNumericCondition(set, condition) {
    if (condition.includes('≤')) {
        const parts = condition.split('≤');
        if (parts.length === 2) {
            const value = parseFloat(parts[1]);
            return set.filter(x => x <= value);
        }
    }
    else if (condition.includes('≥')) {
        const parts = condition.split('≥');
        if (parts.length === 2) {
            const value = parseFloat(parts[1]);
            return set.filter(x => x >= value);
        }
    }
    else if (condition.includes('<')) {
        const parts = condition.split('<');
        if (parts.length === 2) {
            const value = parseFloat(parts[1]);
            return set.filter(x => x < value);
        }
    }
    else if (condition.includes('>')) {
        const parts = condition.split('>');
        if (parts.length === 2) {
            const value = parseFloat(parts[1]);
            return set.filter(x => x > value);
        }
    }
    
    return set;
}

function applyEqualityCondition(set, condition) {
    // برای شرایط مانند x=2k
    if (condition.includes('=') && condition.includes('k')) {
        const parts = condition.split('=');
        if (parts.length === 2) {
            const coefficient = parseInt(parts[1].replace('k', '')) || 1;
            return set.filter(x => x % coefficient === 0);
        }
    }
    return set;
}

// نمایش مجموعه‌ها
function showAllSets() {
    console.log('📋 نمایش مجموعه‌ها - تعداد:', AppState.sets.size);
    
    if (AppState.sets.size === 0) {
        document.getElementById("step").innerHTML = `
            <div class="step-container">
                <h3>مجموعه‌های موجود</h3>
                <p>هنوز هیچ مجموعه‌ای ایجاد نشده است.</p>
                <button onclick="addNewSet()" class="btn btn-primary">➕ ایجاد مجموعه جدید</button>
                <button onclick="showMainMenu()" class="btn btn-secondary">🔙 بازگشت</button>
            </div>
        `;
        return;
    }
    
    let setsHTML = '<div class="step-container"><h3>مجموعه‌های موجود</h3>';
    setsHTML += `<p>تعداد مجموعه‌ها: <strong>${AppState.sets.size}</strong></p>`;
    
    AppState.sets.forEach((setData, name) => {
        let content = '';
        
        if (setData.type === 'symbolic') {
            content = `
                <div class="set-expression">${setData.expression}</div>
                <div class="set-content">مقادیر: ${formatSet(setData.elements)}</div>
            `;
        } else if (setData.type === 'verbal') {
            content = `
                <div class="set-description">${setData.description}</div>
                <div class="set-content">مقادیر: ${formatSet(setData.elements)}</div>
            `;
        } else {
            content = `<div class="set-content">${formatSet(setData.elements)}</div>`;
        }
        
        setsHTML += `
            <div class="set-item">
                <div class="set-name">${name} <small>(${getTypeName(setData.type)})</small></div>
                ${content}
                <div class="set-actions">
                    <button onclick="editSet('${name}')" class="btn btn-info">✏️ ویرایش</button>
                    <button onclick="deleteSet('${name}')" class="btn btn-danger">🗑️ حذف</button>
                </div>
            </div>
        `;
    });
    
    setsHTML += `
        <div class="button-group">
            <button onclick="addNewSet()" class="btn btn-success">➕ مجموعه جدید</button>
            <button onclick="showMainMenu()" class="btn btn-secondary">🔙 بازگشت</button>
        </div>
    </div>`;
    
    document.getElementById("step").innerHTML = setsHTML;
}

function getTypeName(type) {
    const typeNames = {
        'symbolic': 'نمادین',
        'verbal': 'کلامی',
        'normal': 'عادی'
    };
    return typeNames[type] || type;
}

// ویرایش و حذف مجموعه‌ها
function editSet(name) {
    const setData = AppState.sets.get(name);
    
    if (setData.type === 'symbolic') {
        document.getElementById("step").innerHTML = `
            <div class="step-container">
                <h3>ویرایش مجموعه ${name}</h3>
                <div class="form-group">
                    <label class="form-label">عبارت نمادین:</label>
                    <input type="text" id="editSetExpression" class="form-input" value="${setData.expression}">
                </div>
                <div class="button-group">
                    <button onclick="updateSymbolicSet('${name}')" class="btn btn-success">💾 به‌روزرسانی</button>
                    <button onclick="showAllSets()" class="btn btn-secondary">🔙 بازگشت</button>
                </div>
            </div>
        `;
    } else if (setData.type === 'verbal') {
        document.getElementById("step").innerHTML = `
            <div class="step-container">
                <h3>ویرایش مجموعه ${name}</h3>
                <div class="form-group">
                    <label class="form-label">توصیف مجموعه:</label>
                    <textarea id="editSetDescription" class="form-input" rows="3">${setData.description}</textarea>
                </div>
                <div class="button-group">
                    <button onclick="updateVerbalSet('${name}')" class="btn btn-success">💾 به‌روزرسانی</button>
                    <button onclick="showAllSets()" class="btn btn-secondary">🔙 بازگشت</button>
                </div>
            </div>
        `;
    } else {
        document.getElementById("step").innerHTML = `
            <div class="step-container">
                <h3>ویرایش مجموعه ${name}</h3>
                <div class="form-group">
                    <label class="form-label">اعضای مجموعه:</label>
                    <input type="text" id="editSetElements" class="form-input" value="${setData.elements.join(', ')}">
                </div>
                <div class="button-group">
                    <button onclick="updateNormalSet('${name}')" class="btn btn-success">💾 به‌روزرسانی</button>
                    <button onclick="showAllSets()" class="btn btn-secondary">🔙 بازگشت</button>
                </div>
            </div>
        `;
    }
}

function updateSymbolicSet(name) {
    const expressionInput = document.getElementById("editSetExpression");
    const expression = expressionInput.value.trim();
    
    AppState.sets.set(name, {
        type: 'symbolic',
        expression: expression,
        elements: parseSymbolicExpression(expression)
    });
    StorageManager.saveState();
    showMessage(`✅ مجموعه "${name}" به‌روزرسانی شد`, 'success');
    showAllSets();
}

function updateVerbalSet(name) {
    const descriptionInput = document.getElementById("editSetDescription");
    const description = descriptionInput.value.trim();
    
    AppState.sets.set(name, {
        type: 'verbal',
        description: description,
        elements: parseVerbalDescription(description)
    });
    StorageManager.saveState();
    showMessage(`✅ مجموعه "${name}" به‌روزرسانی شد`, 'success');
    showAllSets();
}

function updateNormalSet(name) {
    const elementsInput = document.getElementById("editSetElements");
    const elements = parseSet(elementsInput.value);
    
    AppState.sets.set(name, {
        type: 'normal',
        elements: elements
    });
    StorageManager.saveState();
    showMessage(`✅ مجموعه "${name}" به‌روزرسانی شد`, 'success');
    showAllSets();
}

function deleteSet(name) {
    if (confirm(`آیا از حذف مجموعه "${name}" مطمئن هستید؟`)) {
        AppState.sets.delete(name);
        StorageManager.saveState();
        showMessage(`✅ مجموعه "${name}" حذف شد`, 'success');
        showAllSets();
    }
}

// عملیات روی مجموعه‌ها
function showSetOperations() {
    console.log('🧮 عملیات مجموعه‌ها - تعداد:', AppState.sets.size);
    
    if (AppState.sets.size < 2) {
        showMessage('برای انجام عملیات حداقل به ۲ مجموعه نیاز دارید', 'warning');
        return;
    }
    
    let setsHTML = '';
    AppState.sets.forEach((setData, name) => {
        const elementCount = setData.elements ? setData.elements.length : 0;
        setsHTML += `<option value="${name}">${name} (${elementCount} عضو)</option>`;
    });
    
    document.getElementById("step").innerHTML = `
        <div class="step-container">
            <h3>عملیات روی مجموعه‌ها</h3>
            <p>تعداد مجموعه‌های موجود: <strong>${AppState.sets.size}</strong></p>
            <div class="form-group">
                <label class="form-label">مجموعه اول:</label>
                <select id="setA" class="form-input">${setsHTML}</select>
            </div>
            <div class="form-group">
                <label class="form-label">عملیات:</label>
                <select id="operation" class="form-input">
                    <option value="union">اتحاد (A ∪ B)</option>
                    <option value="intersection">اشتراک (A ∩ B)</option>
                    <option value="difference">تفاضل (A - B)</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">مجموعه دوم:</label>
                <select id="setB" class="form-input">${setsHTML}</select>
            </div>
            <div class="button-group">
                <button onclick="performSetOperation()" class="btn btn-primary">🧮 انجام عملیات</button>
                <button onclick="showMainMenu()" class="btn btn-secondary">🔙 بازگشت</button>
            </div>
            <div id="operationResult"></div>
        </div>
    `;
}

// توابع عملیات مجموعه‌ای
function union(setA, setB) {
    const result = [...new Set([...setA, ...setB])];
    return result.sort((a, b) => a - b);
}

function intersection(setA, setB) {
    const result = setA.filter(x => setB.includes(x));
    return result.sort((a, b) => a - b);
}

function difference(setA, setB) {
    const result = setA.filter(x => !setB.includes(x));
    return result.sort((a, b) => a - b);
}

function performSetOperation() {
    const setA = document.getElementById("setA").value;
    const setB = document.getElementById("setB").value;
    const operation = document.getElementById("operation").value;
    
    const setDataA = AppState.sets.get(setA);
    const setDataB = AppState.sets.get(setB);
    
    const elementsA = setDataA.elements || [];
    const elementsB = setDataB.elements || [];
    
    let result = [];
    let operationName = '';
    
    switch(operation) {
        case 'union':
            result = union(elementsA, elementsB);
            operationName = 'اتحاد';
            break;
        case 'intersection':
            result = intersection(elementsA, elementsB);
            operationName = 'اشتراک';
            break;
        case 'difference':
            result = difference(elementsA, elementsB);
            operationName = 'تفاضل';
            break;
    }
    
    const resultDiv = document.getElementById("operationResult");
    resultDiv.innerHTML = `
        <div class="success-message">
            <h4>✅ نتیجه ${operationName}:</h4>
            <p><strong>${setA} ${getOperationSymbol(operation)} ${setB} =</strong></p>
            <div style="background: white; padding: 15px; border-radius: 8px; margin: 12px 0; border: 2px solid #e9ecef;">
                ${formatSet(result)}
            </div>
            <p><small>تعداد اعضا: ${result.length}</small></p>
            <p><small>مجموعه A: ${formatSet(elementsA)}</small></p>
            <p><small>مجموعه B: ${formatSet(elementsB)}</small></p>
        </div>
    `;
}

function getOperationSymbol(operation) {
    switch(operation) {
        case 'union': return '∪';
        case 'intersection': return '∩';
        case 'difference': return '−';
        default: return '';
    }
}

// سایر بخش‌ها
function checkMembership() {
    if (AppState.sets.size === 0) {
        showMessage('ابتدا باید مجموعه‌ای ایجاد کنید', 'warning');
        return;
    }
    
    let setsHTML = '';
    AppState.sets.forEach((setData, name) => {
        const elementCount = setData.elements ? setData.elements.length : 0;
        setsHTML += `<option value="${name}">${name} (${elementCount} عضو)</option>`;
    });
    
    document.getElementById("step").innerHTML = `
        <div class="step-container">
            <h3>🔍 بررسی عضویت</h3>
            <p>تعداد مجموعه‌های موجود: <strong>${AppState.sets.size}</strong></p>
            <div class="form-group">
                <label class="form-label">عنصر مورد بررسی:</label>
                <input type="text" id="elementToCheck" class="form-input" placeholder="مثال: 5, 3.14, x">
            </div>
            <div class="form-group">
                <label class="form-label">مجموعه:</label>
                <select id="setToCheck" class="form-input">${setsHTML}</select>
            </div>
            <div class="button-group">
                <button onclick="performMembershipCheck()" class="btn btn-primary">بررسی عضویت</button>
                <button onclick="showMainMenu()" class="btn btn-secondary">🔙 بازگشت</button>
            </div>
            <div id="membershipResult"></div>
        </div>
    `;
}

function performMembershipCheck() {
    const elementInput = document.getElementById("elementToCheck");
    const element = elementInput.value.trim();
    const setName = document.getElementById("setToCheck").value;
    
    if (!element) {
        showMessage('لطفاً عنصر مورد بررسی را وارد کنید', 'error');
        return;
    }
    
    const setData = AppState.sets.get(setName);
    const elements = setData.elements || [];
    
    // تبدیل عنصر به عدد اگر ممکن باشد
    let elementToCheck;
    if (!isNaN(element)) {
        elementToCheck = Number(element);
    } else {
        elementToCheck = element;
    }
    
    const isMember = elements.includes(elementToCheck);
    const symbol = isMember ? '∈' : '∉';
    
    const resultDiv = document.getElementById("membershipResult");
    resultDiv.innerHTML = `
        <div class="${isMember ? 'success' : 'warning'}-message">
            <h4>${isMember ? '✅ عضو مجموعه است' : '❌ عضو مجموعه نیست'}</h4>
            <p><strong>${element} ${symbol} ${setName}</strong></p>
            <p>مجموعه ${setName}: ${formatSet(elements)}</p>
        </div>
    `;
}

// 🔧 **تابع اصلاح شده بررسی زیرمجموعه‌ها**
function checkSubsets() {
    console.log('🔍 بررسی زیرمجموعه‌ها - تعداد مجموعه‌ها:', AppState.sets.size);
    console.log('📋 مجموعه‌های موجود:', Array.from(AppState.sets.keys()));
    
    if (AppState.sets.size < 2) {
        showMessage(`برای بررسی زیرمجموعه‌ها حداقل به ۲ مجموعه نیاز دارید. (مجموعه‌های موجود: ${AppState.sets.size})`, 'warning');
        return;
    }
    
    let setsHTML = '';
    AppState.sets.forEach((setData, name) => {
        const elementCount = setData.elements ? setData.elements.length : 0;
        setsHTML += `<option value="${name}">${name} (${elementCount} عضو)</option>`;
    });
    
    document.getElementById("step").innerHTML = `
        <div class="step-container">
            <h3>📊 بررسی زیرمجموعه‌ها</h3>
            <p>تعداد مجموعه‌های موجود: <strong>${AppState.sets.size}</strong></p>
            <div class="form-group">
                <label class="form-label">مجموعه اول:</label>
                <select id="subsetA" class="form-input">${setsHTML}</select>
            </div>
            <div class="form-group">
                <label class="form-label">مجموعه دوم:</label>
                <select id="subsetB" class="form-input">${setsHTML}</select>
            </div>
            <div class="button-group">
                <button onclick="performSubsetCheck()" class="btn btn-primary">🔍 بررسی زیرمجموعه</button>
                <button onclick="showAllSets()" class="btn btn-info">📋 مشاهده مجموعه‌ها</button>
                <button onclick="showMainMenu()" class="btn btn-secondary">🔙 بازگشت</button>
            </div>
            <div id="subsetResult"></div>
        </div>
    `;
    
    // مطمئن شو که select ها مقدار اولیه داشته باشند
    setTimeout(() => {
        const selectA = document.getElementById('subsetA');
        const selectB = document.getElementById('subsetB');
        if (selectA && selectB && selectA.options.length > 0 && selectB.options.length > 0) {
            // مقدار دومین گزینه برای selectB انتخاب شود
            if (selectB.options.length > 1) {
                selectB.selectedIndex = 1;
            }
        }
    }, 100);
}

function performSubsetCheck() {
    const setA = document.getElementById("subsetA").value;
    const setB = document.getElementById("subsetB").value;
    
    console.log('🔍 بررسی زیرمجموعه:', setA, 'و', setB);
    
    const setDataA = AppState.sets.get(setA);
    const setDataB = AppState.sets.get(setB);
    
    const elementsA = setDataA.elements || [];
    const elementsB = setDataB.elements || [];
    
    const isSubset = elementsA.every(x => elementsB.includes(x));
    const isProperSubset = isSubset && elementsA.length < elementsB.length;
    const isEqual = isSubset && elementsA.length === elementsB.length;
    
    let resultText = '';
    if (isEqual) {
        resultText = `${setA} برابر با ${setB} است (${setA} = ${setB})`;
    } else if (isProperSubset) {
        resultText = `${setA} زیرمجموعهٔ سره ${setB} است (${setA} ⊂ ${setB})`;
    } else if (isSubset) {
        resultText = `${setA} زیرمجموعهٔ ${setB} است (${setA} ⊆ ${setB})`;
    } else {
        resultText = `${setA} زیرمجموعهٔ ${setB} نیست`;
    }
    
    const resultDiv = document.getElementById("subsetResult");
    resultDiv.innerHTML = `
        <div class="${isSubset ? 'success' : 'warning'}-message">
            <h4>${isSubset ? '✅ زیرمجموعه است' : '❌ زیرمجموعه نیست'}</h4>
            <p><strong>${resultText}</strong></p>
            <p><small>مجموعه ${setA}: ${formatSet(elementsA)}</small></p>
            <p><small>مجموعه ${setB}: ${formatSet(elementsB)}</small></p>
            <p><small>تعداد اعضای ${setA}: ${elementsA.length}</small></p>
            <p><small>تعداد اعضای ${setB}: ${elementsB.length}</small></p>
        </div>
    `;
}

function showUniversalSets() {
    let setsHTML = '';
    for (const [name, elements] of Object.entries(AppState.universalSets)) {
        setsHTML += `
            <div class="set-item">
                <div class="set-name">${name}</div>
                <div class="set-content">${formatSet(elements)}</div>
                <div class="set-actions">
                    <button onclick="addUniversalSet('${name}')" class="btn btn-success">➕ افزودن به مجموعه‌ها</button>
                </div>
            </div>
        `;
    }
    
    document.getElementById("step").innerHTML = `
        <div class="step-container">
            <h3>مجموعه‌های جهانی</h3>
            ${setsHTML}
            <button onclick="showMainMenu()" class="btn btn-secondary">🔙 بازگشت</button>
        </div>
    `;
}

function addUniversalSet(name) {
    if (AppState.sets.has(name)) {
        showMessage(`مجموعه ${name} از قبل وجود دارد`, 'warning');
        return;
    }
    
    AppState.sets.set(name, {
        type: 'universal',
        elements: [...AppState.universalSets[name]],
        createdAt: new Date().toISOString()
    });
    
    StorageManager.saveState();
    showMessage(`✅ مجموعه جهانی "${name}" اضافه شد`, 'success');
    showUniversalSets();
}

// نمایش گرافیکی - کاملاً پیاده‌سازی شده
function showVisualizations() {
    if (AppState.sets.size === 0) {
        showMessage('برای نمایش گرافیکی حداقل به یک مجموعه نیاز دارید', 'warning');
        return;
    }

    document.getElementById("step").innerHTML = `
        <div class="step-container">
            <h3>📊 نمایش گرافیکی مجموعه‌ها</h3>
            <p>تعداد مجموعه‌های موجود: <strong>${AppState.sets.size}</strong></p>
            <p>نوع نمایش گرافیکی را انتخاب کنید:</p>
            
            <div class="visualization-options">
                <div class="viz-option" onclick="showVennDiagram()">
                    <div class="viz-icon">🔵</div>
                    <div class="viz-title">نمودار ون</div>
                    <div class="viz-desc">نمایش روابط بین ۲ یا ۳ مجموعه</div>
                </div>
                
                <div class="viz-option" onclick="showNumberLine()">
                    <div class="viz-icon">📏</div>
                    <div class="viz-title">محور اعداد</div>
                    <div class="viz-desc">نمایش مجموعه‌های عددی روی محور</div>
                </div>
                
                <div class="viz-option" onclick="showCardinalityChart()">
                    <div class="viz-icon">📈</div>
                    <div class="viz-title">نمودار اندازه‌ها</div>
                    <div class="viz-desc">مقایسه تعداد اعضای مجموعه‌ها</div>
                </div>
                
                <div class="viz-option" onclick="showSetRelations()">
                    <div class="viz-icon">🔄</div>
                    <div class="viz-title">روابط مجموعه‌ها</div>
                    <div class="viz-desc">نمایش گرافیکی تمام روابط</div>
                </div>
            </div>
            
            <div class="button-group">
                <button onclick="showMainMenu()" class="btn btn-secondary">🔙 بازگشت</button>
            </div>
        </div>
    `;
}

function showVennDiagram() {
    if (AppState.sets.size < 2) {
        showMessage('برای نمایش نمودار ون حداقل به ۲ مجموعه نیاز دارید', 'warning');
        return;
    }

    let setsHTML = '';
    const setNames = Array.from(AppState.sets.keys());
    
    setNames.forEach((name, index) => {
        setsHTML += `
            <div class="form-check">
                <input type="checkbox" id="vennSet${index}" name="vennSets" value="${name}" ${index < 3 ? 'checked' : ''} ${index >= 3 ? 'disabled' : ''}>
                <label for="vennSet${index}">${name}</label>
            </div>
        `;
    });

    document.getElementById("step").innerHTML = `
        <div class="step-container">
            <h3>🔵 نمودار ون</h3>
            <p>حداکثر ۳ مجموعه را برای نمایش انتخاب کنید:</p>
            
            <div class="form-group">
                <label class="form-label">مجموعه‌ها:</label>
                <div class="sets-checkbox">
                    ${setsHTML}
                </div>
                <small>نمودار ون حداکثر از ۳ مجموعه پشتیبانی می‌کند</small>
            </div>
            
            <div class="button-group">
                <button onclick="generateVennDiagram()" class="btn btn-primary">🎨 تولید نمودار</button>
                <button onclick="showVisualizations()" class="btn btn-secondary">🔙 بازگشت</button>
            </div>
            
            <div id="vennResult" class="visualization-result"></div>
        </div>
    `;
}

function generateVennDiagram() {
    const selectedSets = [];
    const checkboxes = document.querySelectorAll('input[name="vennSets"]:checked');
    
    checkboxes.forEach(checkbox => {
        selectedSets.push(checkbox.value);
    });

    if (selectedSets.length < 2) {
        showMessage('حداقل ۲ مجموعه را انتخاب کنید', 'error');
        return;
    }

    const setsData = selectedSets.map(name => ({
        name: name,
        elements: AppState.sets.get(name).elements || []
    }));

    const vennHTML = createVennDiagramHTML(setsData);
    document.getElementById('vennResult').innerHTML = vennHTML;
}

function createVennDiagramHTML(sets) {
    const colors = ['#4c8bff', '#28a745', '#ffc107'];
    
    if (sets.length === 2) {
        return createTwoSetVenn(sets, colors);
    } else if (sets.length === 3) {
        return createThreeSetVenn(sets, colors);
    }
    
    return '<div class="error-message">تعداد مجموعه‌ها باید ۲ یا ۳ باشد</div>';
}

function createTwoSetVenn(sets, colors) {
    const [setA, setB] = sets;
    const intersectionAB = intersection(setA.elements, setB.elements);
    const onlyA = difference(setA.elements, setB.elements);
    const onlyB = difference(setB.elements, setA.elements);
    
    return `
        <div class="venn-container">
            <h4>نمودار ون - ${setA.name} و ${setB.name}</h4>
            <div class="venn-diagram venn-2">
                <div class="venn-set venn-set-a" style="background: ${colors[0]}20; border: 3px solid ${colors[0]}">
                    <div class="venn-label">${setA.name}</div>
                </div>
                
                <div class="venn-set venn-set-b" style="background: ${colors[1]}20; border: 3px solid ${colors[1]}">
                    <div class="venn-label">${setB.name}</div>
                </div>
            </div>
            
            <div class="venn-regions">
                <div class="venn-region region-a" style="background: ${colors[0]}15">
                    <strong>فقط ${setA.name}</strong>
                    <div class="region-elements">${formatSet(onlyA)}</div>
                    <small>${onlyA.length} عضو</small>
                </div>
                
                <div class="venn-region region-intersection" style="background: ${mixColors(colors[0], colors[1])}25">
                    <strong>${setA.name} ∩ ${setB.name}</strong>
                    <div class="region-elements">${formatSet(intersectionAB)}</div>
                    <small>${intersectionAB.length} عضو</small>
                </div>
                
                <div class="venn-region region-b" style="background: ${colors[1]}15">
                    <strong>فقط ${setB.name}</strong>
                    <div class="region-elements">${formatSet(onlyB)}</div>
                    <small>${onlyB.length} عضو</small>
                </div>
            </div>
            
            <div class="venn-legend">
                <div class="legend-item">
                    <span class="legend-color" style="background: ${colors[0]}"></span>
                    <span>${setA.name}: ${setA.elements.length} عضو</span>
                </div>
                <div class="legend-item">
                    <span class="legend-color" style="background: ${colors[1]}"></span>
                    <span>${setB.name}: ${setB.elements.length} عضو</span>
                </div>
                <div class="legend-item">
                    <span class="legend-color" style="background: ${mixColors(colors[0], colors[1])}"></span>
                    <span>اشتراک: ${intersectionAB.length} عضو</span>
                </div>
            </div>
        </div>
    `;
}

function createThreeSetVenn(sets, colors) {
    const [setA, setB, setC] = sets;
    
    // محاسبه تمام نواحی
    const AB = intersection(setA.elements, setB.elements);
    const AC = intersection(setA.elements, setC.elements);
    const BC = intersection(setB.elements, setC.elements);
    const ABC = intersection(AB, setC.elements);
    
    const onlyA = difference(difference(setA.elements, setB.elements), setC.elements);
    const onlyB = difference(difference(setB.elements, setA.elements), setC.elements);
    const onlyC = difference(difference(setC.elements, setA.elements), setB.elements);
    
    const onlyAB = difference(AB, setC.elements);
    const onlyAC = difference(AC, setB.elements);
    const onlyBC = difference(BC, setA.elements);

    return `
        <div class="venn-container">
            <h4>نمودار ون - ${setA.name}، ${setB.name} و ${setC.name}</h4>
            <div class="venn-diagram venn-3">
                <div class="venn-set venn-set-a" style="background: ${colors[0]}20; border: 3px solid ${colors[0]}">
                    <div class="venn-label">${setA.name}</div>
                </div>
                
                <div class="venn-set venn-set-b" style="background: ${colors[1]}20; border: 3px solid ${colors[1]}">
                    <div class="venn-label">${setB.name}</div>
                </div>
                
                <div class="venn-set venn-set-c" style="background: ${colors[2]}20; border: 3px solid ${colors[2]}">
                    <div class="venn-label">${setC.name}</div>
                </div>
            </div>
            
            <div class="venn-regions">
                <div class="venn-region region-a" style="background: ${colors[0]}15">
                    <strong>فقط ${setA.name}</strong>
                    <div class="region-elements">${formatSet(onlyA)}</div>
                    <small>${onlyA.length} عضو</small>
                </div>
                
                <div class="venn-region region-b" style="background: ${colors[1]}15">
                    <strong>فقط ${setB.name}</strong>
                    <div class="region-elements">${formatSet(onlyB)}</div>
                    <small>${onlyB.length} عضو</small>
                </div>
                
                <div class="venn-region region-c" style="background: ${colors[2]}15">
                    <strong>فقط ${setC.name}</strong>
                    <div class="region-elements">${formatSet(onlyC)}</div>
                    <small>${onlyC.length} عضو</small>
                </div>
                
                <div class="venn-region region-ab" style="background: ${mixColors(colors[0], colors[1])}25">
                    <strong>${setA.name} ∩ ${setB.name}</strong>
                    <div class="region-elements">${formatSet(onlyAB)}</div>
                    <small>${onlyAB.length} عضو</small>
                </div>
                
                <div class="venn-region region-ac" style="background: ${mixColors(colors[0], colors[2])}25">
                    <strong>${setA.name} ∩ ${setC.name}</strong>
                    <div class="region-elements">${formatSet(onlyAC)}</div>
                    <small>${onlyAC.length} عضو</small>
                </div>
                
                <div class="venn-region region-bc" style="background: ${mixColors(colors[1], colors[2])}25">
                    <strong>${setB.name} ∩ ${setC.name}</strong>
                    <div class="region-elements">${formatSet(onlyBC)}</div>
                    <small>${onlyBC.length} عضو</small>
                </div>
                
                <div class="venn-region region-abc" style="background: ${mixColors(mixColors(colors[0], colors[1]), colors[2])}35">
                    <strong>${setA.name} ∩ ${setB.name} ∩ ${setC.name}</strong>
                    <div class="region-elements">${formatSet(ABC)}</div>
                    <small>${ABC.length} عضو</small>
                </div>
            </div>
        </div>
    `;
}

function showNumberLine() {
    if (AppState.sets.size === 0) {
        showMessage('ابتدا باید مجموعه‌ای ایجاد کنید', 'warning');
        return;
    }

    let setsHTML = '';
    AppState.sets.forEach((setData, name) => {
        const elementCount = setData.elements ? setData.elements.length : 0;
        setsHTML += `<option value="${name}">${name} (${elementCount} عضو)</option>`;
    });

    document.getElementById("step").innerHTML = `
        <div class="step-container">
            <h3>📏 محور اعداد</h3>
            <p>مجموعه‌ای برای نمایش روی محور اعداد انتخاب کنید:</p>
            
            <div class="form-group">
                <label class="form-label">مجموعه:</label>
                <select id="numberLineSet" class="form-input">${setsHTML}</select>
            </div>
            
            <div class="button-group">
                <button onclick="generateNumberLine()" class="btn btn-primary">📊 تولید محور</button>
                <button onclick="showVisualizations()" class="btn btn-secondary">🔙 بازگشت</button>
            </div>
            
            <div id="numberLineResult" class="visualization-result"></div>
        </div>
    `;
}

function generateNumberLine() {
    const setName = document.getElementById("numberLineSet").value;
    const setData = AppState.sets.get(setName);
    const elements = setData.elements || [];
    
    // فقط اعداد را فیلتر کن
    const numbers = elements.filter(x => typeof x === 'number');
    
    if (numbers.length === 0) {
        document.getElementById('numberLineResult').innerHTML = `
            <div class="error-message">
                این مجموعه شامل اعداد نیست یا خالی است
            </div>
        `;
        return;
    }
    
    const minVal = Math.min(...numbers);
    const maxVal = Math.max(...numbers);
    const range = maxVal - minVal;
    const scale = range > 20 ? 5 : 1; // مقیاس برای نمایش
    
    let lineHTML = `
        <div class="number-line">
            <h4>محور اعداد - مجموعه ${setName}</h4>
            <div class="line-container" style="margin: 40px 0;">
    `;
    
    // ایجاد نقاط روی محور
    const start = Math.floor(minVal / scale) * scale;
    const end = Math.ceil(maxVal / scale) * scale;
    
    for (let i = start; i <= end; i += scale) {
        const position = ((i - minVal) / range) * 90 + 5; // موقعیت درصدی
        lineHTML += `
            <div class="line-point" style="left: ${position}%"></div>
            <div class="line-label" style="left: ${position}%">${i}</div>
        `;
    }
    
    // نمایش مجموعه
    lineHTML += `
                <div class="set-range" style="left: 5%; width: 90%; background: ${getColorForSet(setName)}80">
                    <div class="range-label" style="left: 50%; transform: translateX(-50%);">${setName}</div>
                </div>
            </div>
            <div class="set-info">
                <p><strong>مجموعه ${setName}:</strong> ${formatSet(numbers)}</p>
                <p><small>بازه: از ${minVal} تا ${maxVal}</small></p>
                <p><small>تعداد اعضا: ${numbers.length}</small></p>
            </div>
        </div>
    `;
    
    document.getElementById('numberLineResult').innerHTML = lineHTML;
}

function showCardinalityChart() {
    if (AppState.sets.size === 0) {
        showMessage('ابتدا باید مجموعه‌ای ایجاد کنید', 'warning');
        return;
    }

    document.getElementById("step").innerHTML = `
        <div class="step-container">
            <h3>📈 نمودار اندازه مجموعه‌ها</h3>
            <p>مقایسه تعداد اعضای مجموعه‌ها:</p>
            
            <div class="button-group">
                <button onclick="generateCardinalityChart()" class="btn btn-primary">📊 تولید نمودار</button>
                <button onclick="showVisualizations()" class="btn btn-secondary">🔙 بازگشت</button>
            </div>
            
            <div id="chartResult" class="visualization-result"></div>
        </div>
    `;
}

function generateCardinalityChart() {
    const setsArray = Array.from(AppState.sets.entries());
    const maxCardinality = Math.max(...setsArray.map(([_, data]) => data.elements.length));
    
    let chartHTML = `
        <div class="cardinality-chart">
            <h4>نمودار اندازه مجموعه‌ها</h4>
            <div class="chart-bars">
    `;
    
    setsArray.forEach(([name, data], index) => {
        const height = (data.elements.length / maxCardinality) * 150 + 20;
        const color = getColorForSet(name);
        
        chartHTML += `
            <div class="chart-bar" style="height: ${height}px; background: ${color}">
                <div class="bar-value">${data.elements.length}</div>
                <div class="bar-label">${name}</div>
            </div>
        `;
    });
    
    chartHTML += `
            </div>
            <div class="chart-info">
                <p><strong>مجموع اعضای تمام مجموعه‌ها:</strong> ${setsArray.reduce((sum, [_, data]) => sum + data.elements.length, 0)}</p>
                <p><strong>میانگین اندازه مجموعه‌ها:</strong> ${(setsArray.reduce((sum, [_, data]) => sum + data.elements.length, 0) / setsArray.length).toFixed(1)}</p>
            </div>
        </div>
    `;
    
    document.getElementById('chartResult').innerHTML = chartHTML;
}

function showSetRelations() {
    if (AppState.sets.size < 2) {
        showMessage('برای نمایش روابط حداقل به ۲ مجموعه نیاز دارید', 'warning');
        return;
    }

    document.getElementById("step").innerHTML = `
        <div class="step-container">
            <h3>🔄 روابط بین مجموعه‌ها</h3>
            <p>بررسی تمام روابط ممکن بین مجموعه‌ها:</p>
            
            <div class="button-group">
                <button onclick="generateSetRelations()" class="btn btn-primary">🔍 تحلیل روابط</button>
                <button onclick="showVisualizations()" class="btn btn-secondary">🔙 بازگشت</button>
            </div>
            
            <div id="relationsResult" class="visualization-result"></div>
        </div>
    `;
}

function generateSetRelations() {
    const setsArray = Array.from(AppState.sets.entries());
    let relationsHTML = '<div class="relations-analysis"><h4>تحلیل روابط مجموعه‌ها</h4>';
    
    for (let i = 0; i < setsArray.length; i++) {
        for (let j = i + 1; j < setsArray.length; j++) {
            const [nameA, dataA] = setsArray[i];
            const [nameB, dataB] = setsArray[j];
            
            const intersectionAB = intersection(dataA.elements, dataB.elements);
            const unionAB = union(dataA.elements, dataB.elements);
            const diffAB = difference(dataA.elements, dataB.elements);
            const diffBA = difference(dataB.elements, dataA.elements);
            const isSubsetAB = diffAB.length === 0;
            const isSubsetBA = diffBA.length === 0;
            
            relationsHTML += `
                <div class="relation-pair" style="border: 2px solid ${getColorForSet(nameA)}; margin: 10px 0; padding: 15px; border-radius: 8px;">
                    <h5>${nameA} و ${nameB}</h5>
                    <div class="relation-details">
                        <p><strong>اشتراک:</strong> ${formatSet(intersectionAB)} (${intersectionAB.length} عضو)</p>
                        <p><strong>اتحاد:</strong> ${formatSet(unionAB)} (${unionAB.length} عضو)</p>
                        <p><strong>تفاضل ${nameA} - ${nameB}:</strong> ${formatSet(diffAB)} (${diffAB.length} عضو)</p>
                        <p><strong>تفاضل ${nameB} - ${nameA}:</strong> ${formatSet(diffBA)} (${diffBA.length} عضو)</p>
                        <p><strong>روابط:</strong> 
                            ${isSubsetAB ? `${nameA} ⊆ ${nameB}` : ''}
                            ${isSubsetBA ? `${nameB} ⊆ ${nameA}` : ''}
                            ${!isSubsetAB && !isSubsetBA ? 'هیچکدام زیرمجموعه نیستند' : ''}
                        </p>
                    </div>
                </div>
            `;
        }
    }
    
    relationsHTML += '</div>';
    document.getElementById('relationsResult').innerHTML = relationsHTML;
}

// توابع کمکی
function mixColors(color1, color2) {
    // ترکیب ساده دو رنگ - برای نمایش بهتر
    return color1 === '#4c8bff' ? '#1e6fdb' : 
           color1 === '#28a745' ? '#1e7e34' : 
           '#e0a800';
}

function getColorForSet(setName) {
    const colors = ['#4c8bff', '#28a745', '#ffc107', '#dc3545', '#17a2b8', '#6c757d'];
    let hash = 0;
    for (let i = 0; i < setName.length; i++) {
        hash = setName.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
}

function showMessage(message, type = 'info', duration = 5000) {
    const stepSection = document.getElementById("step");
    if (!stepSection) return;
    
    // حذف پیام‌های قدیمی
    const oldMessages = stepSection.querySelectorAll('.message-fade');
    oldMessages.forEach(msg => {
        if (msg.parentNode) {
            msg.remove();
        }
    });
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `${type}-message message-fade`;
    messageDiv.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()" class="btn-close-message">×</button>
    `;
    
    messageDiv.querySelector('.btn-close-message').style.cssText = `
        background: none;
        border: none;
        font-size: 18px;
        cursor: pointer;
        padding: 0;
        margin-right: 10px;
        float: left;
    `;
    
    stepSection.insertBefore(messageDiv, stepSection.firstChild);
    
    if (duration > 0) {
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, duration);
    }
}

function parseSet(input) {
    try {
        if (typeof input !== 'string' || !input.trim()) {
            return [];
        }
        
        input = input.replace(/\s/g, '');
        
        if (input === '∅' || input === '{}') return [];
        
        if (input.startsWith('{') && input.endsWith('}')) {
            const content = input.slice(1, -1);
            if (content === '') return [];
            
            const elements = content.split(',').filter(item => item !== '');
            return elements.map(item => {
                const num = Number(item);
                return isNaN(num) ? item : num;
            });
        }
        
        const elements = input.split(',').filter(item => item !== '');
        return elements.map(item => {
            const num = Number(item);
            return isNaN(num) ? item : num;
        });
        
    } catch (error) {
        console.error('Error parsing set:', error);
        showMessage(`خطا در تجزیه مجموعه: ${error.message}`, 'error');
        return [];
    }
}

function formatSet(elements) {
    if (!elements || elements.length === 0) return '∅';
    return `{${elements.join(', ')}}`;
}

// 🔧 **تابع دیباگ برای عیب‌یابی**
function debugAppState() {
    console.log('=== 🐛 وضعیت برنامه ===');
    console.log('تعداد مجموعه‌ها:', AppState.sets.size);
    console.log('مجموعه‌ها:', Array.from(AppState.sets.entries()));
    console.log('localStorage:', localStorage.getItem('setLabState'));
    console.log('====================');
    
    showMessage(`
        🐛 وضعیت دیباگ:<br>
        • تعداد مجموعه‌ها: ${AppState.sets.size}<br>
        • نام مجموعه‌ها: ${Array.from(AppState.sets.keys()).join(', ') || 'هیچ'}<br>
        • localStorage: ${localStorage.getItem('setLabState') ? 'موجود' : 'خالی'}
    `, 'info', 10000);
}