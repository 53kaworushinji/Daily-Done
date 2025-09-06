// 获取DOM元素
const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const encouragementMessage = document.getElementById('encouragement-message');
const currentDateElement = document.getElementById('current-date');

// 视图相关元素
const todayViewBtn = document.getElementById('today-view-btn');
const historyViewBtn = document.getElementById('history-view-btn');
const todayView = document.getElementById('today-view');
const historyView = document.getElementById('history-view');

// 日历相关元素
const prevMonthBtn = document.getElementById('prev-month-btn');
const nextMonthBtn = document.getElementById('next-month-btn');
const calendarTitle = document.getElementById('calendar-title');
const calendarBody = document.getElementById('calendar-body');
const selectedDateTitle = document.getElementById('selected-date-title');
const historyTaskList = document.getElementById('history-task-list');
const historyEncouragementMessage = document.getElementById('history-encouragement-message');

// 主题选择器相关元素
const themeSelectorBtn = document.getElementById('theme-selector-btn');
const themePanel = document.getElementById('theme-panel');
const colorOptions = document.querySelectorAll('.color-option');
const colorPicker = document.getElementById('color-picker');
const hexInput = document.getElementById('hex-input');
const applyHexBtn = document.getElementById('apply-hex-btn');

// 当前视图状态
let currentView = 'today'; // 'today' 或 'history'
let currentMonth = new Date(); // 当前日历显示的月份
let selectedDate = null; // 历史视图中选中的日期

// 马卡龙主题色配置
const themeColors = {
    '#4caf50': { // 默认绿色
        name: 'default',
        dark: '#45a049'
    },
    '#FFD1DC': { // 浅粉红
        name: 'pink',
        dark: '#e6b8c5'
    },
    '#B4F8C8': { // 薄荷绿
        name: 'mint',
        dark: '#a1dfa3'
    },
    '#FBE7B2': { // 淡黄色
        name: 'yellow',
        dark: '#e2d0a0'
    },
    '#A0E7E5': { // 浅蓝色
        name: 'blue',
        dark: '#90cfcf'
    },
    '#D4BBFC': { // 淡紫色
        name: 'purple',
        dark: '#bfaac5'
    }
};

// 获取今天的日期字符串 (YYYY-MM-DD)
function getTodayString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// 获取指定日期的显示格式
function getDisplayDateString(dateString) {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const dayOfWeek = days[date.getDay()];
    return `${year}年${month}月${day}日 ${dayOfWeek}`;
}

// 从localStorage获取历史记录数据
function getHistoryData() {
    const storedData = localStorage.getItem('doneHistory');
    return storedData ? JSON.parse(storedData) : {};
}

// 保存历史记录数据到localStorage
function saveHistoryData(historyData) {
    localStorage.setItem('doneHistory', JSON.stringify(historyData));
}

// 获取指定日期的任务列表
function getTasksForDate(dateString) {
    const historyData = getHistoryData();
    return historyData[dateString] || [];
}

// 保存指定日期的任务列表
function saveTasksForDate(dateString, tasks) {
    const historyData = getHistoryData();
    if (tasks.length > 0) {
        historyData[dateString] = tasks;
    } else {
        delete historyData[dateString];
    }
    saveHistoryData(historyData);
}

// 获取今天的任务列表
function getTodaysTasks() {
    return getTasksForDate(getTodayString());
}

// 保存今天的任务列表
function saveTodaysTasks(tasks) {
    saveTasksForDate(getTodayString(), tasks);
}

// 渲染今日任务列表
function renderTodayTasks() {
    const tasks = getTodaysTasks();
    taskList.innerHTML = '';
    
    if (tasks.length === 0) {
        encouragementMessage.style.display = 'block';
        encouragementMessage.textContent = '今天还没有记录哦，完成一件事后快来记录吧！';
    } else {
        encouragementMessage.style.display = 'none';
        tasks.forEach((task, index) => {
            const taskItem = document.createElement('li');
            taskItem.className = 'task-item';
            taskItem.innerHTML = `
                <input type="checkbox" class="task-checkbox" checked disabled>
                <span class="task-text">${task}</span>
                <button class="delete-btn" data-index="${index}">×</button>
            `;
            taskList.appendChild(taskItem);
        });
    }
    
    // 为删除按钮添加事件监听器
    document.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            deleteTodayTask(index);
        });
    });
}

// 添加今日新任务
function addTodayTask() {
    const taskText = taskInput.value.trim();
    if (taskText === '') return;
    
    const tasks = getTodaysTasks();
    tasks.push(taskText);
    saveTodaysTasks(tasks);
    
    taskInput.value = '';
    renderTodayTasks();
}

// 删除今日任务
function deleteTodayTask(index) {
    const tasks = getTodaysTasks();
    tasks.splice(index, 1);
    saveTodaysTasks(tasks);
    renderTodayTasks();
}

// 切换视图
function switchView(view) {
    if (view === 'today') {
        todayView.classList.remove('hidden');
        historyView.classList.add('hidden');
        todayViewBtn.classList.add('active');
        historyViewBtn.classList.remove('active');
        currentView = 'today';
    } else if (view === 'history') {
        todayView.classList.add('hidden');
        historyView.classList.remove('hidden');
        todayViewBtn.classList.remove('active');
        historyViewBtn.classList.add('active');
        currentView = 'history';
        // 初始化日历视图
        renderCalendar();
    }
}

// 渲染日历
function renderCalendar() {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    // 设置日历标题
    calendarTitle.textContent = `${year}年${month + 1}月`;
    
    // 清空日历表格
    calendarBody.innerHTML = '';
    
    // 获取当月第一天和最后一天
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    // 获取第一天是星期几 (0-6, 0表示周日)
    const firstDayOfWeek = firstDay.getDay();
    
    // 获取最后一天是几号
    const daysInMonth = lastDay.getDate();
    
    // 获取历史数据
    const historyData = getHistoryData();
    
    // 创建日历表格
    let date = 1;
    for (let i = 0; i < 6; i++) {
        const row = document.createElement('tr');
        
        for (let j = 0; j < 7; j++) {
            const cell = document.createElement('td');
            
            if (i === 0 && j < firstDayOfWeek) {
                // 上个月的日期
                const prevMonth = new Date(year, month - 1, 1);
                const prevMonthLastDay = new Date(year, month, 0).getDate();
                const prevDate = prevMonthLastDay - firstDayOfWeek + j + 1;
                cell.textContent = prevDate;
                cell.classList.add('other-month');
                
                // 为上个月的日期添加点击事件
                const prevDateString = `${prevMonth.getFullYear()}-${String(prevMonth.getMonth() + 1).padStart(2, '0')}-${String(prevDate).padStart(2, '0')}`;
                cell.addEventListener('click', () => {
                    selectDate(prevDateString);
                });
                
                // 检查上个月的日期是否有任务记录
                if (historyData[prevDateString]) {
                    cell.classList.add('has-tasks');
                    
                    // 添加任务数量徽标
                    const taskCount = historyData[prevDateString].length;
                    if (taskCount > 0) {
                        const badge = document.createElement('div');
                        badge.className = 'date-badge';
                        badge.textContent = taskCount > 9 ? '9+' : taskCount;
                        cell.appendChild(badge);
                    }
                }
                
                // 检查是否是选中的日期
                if (selectedDate && prevDateString === selectedDate) {
                    cell.classList.add('selected');
                }
            } else if (date > daysInMonth) {
                // 下个月的日期
                const nextMonth = new Date(year, month + 1, 1);
                const nextDate = date - daysInMonth;
                cell.textContent = nextDate;
                cell.classList.add('other-month');
                
                // 为下个月的日期添加点击事件
                const nextDateString = `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, '0')}-${String(nextDate).padStart(2, '0')}`;
                cell.addEventListener('click', () => {
                    selectDate(nextDateString);
                });
                
                // 检查下个月的日期是否有任务记录
                if (historyData[nextDateString]) {
                    cell.classList.add('has-tasks');
                    
                    // 添加任务数量徽标
                    const taskCount = historyData[nextDateString].length;
                    if (taskCount > 0) {
                        const badge = document.createElement('div');
                        badge.className = 'date-badge';
                        badge.textContent = taskCount > 9 ? '9+' : taskCount;
                        cell.appendChild(badge);
                    }
                }
                
                // 检查是否是选中的日期
                if (selectedDate && nextDateString === selectedDate) {
                    cell.classList.add('selected');
                }
                
                date++;
            } else {
                // 当前月的日期
                cell.textContent = date;
                const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
                
                // 检查是否是今天
                const todayString = getTodayString();
                if (dateString === todayString) {
                    cell.classList.add('today');
                }
                
                // 检查是否有任务记录
                if (historyData[dateString]) {
                    cell.classList.add('has-tasks');
                    
                    // 添加任务数量徽标
                    const taskCount = historyData[dateString].length;
                    if (taskCount > 0) {
                        const badge = document.createElement('div');
                        badge.className = 'date-badge';
                        badge.textContent = taskCount > 9 ? '9+' : taskCount;
                        cell.appendChild(badge);
                    }
                }
                
                // 检查是否是选中的日期
                if (selectedDate && dateString === selectedDate) {
                    cell.classList.add('selected');
                }
                
                // 添加点击事件
                cell.addEventListener('click', () => {
                    selectDate(dateString);
                });
                
                date++;
            }
            
            row.appendChild(cell);
        }
        
        // 如果这一行还有当前月的日期，才添加到表格中
        if (date > 1) {
            calendarBody.appendChild(row);
        }
        
        // 如果日期已经超出了当月，停止创建新行
        if (date > daysInMonth) {
            break;
        }
    }
}

// 选择日期并显示该日期的任务
function selectDate(dateString) {
    selectedDate = dateString;
    
    // 更新日历显示（重新渲染以更新选中状态）
    renderCalendar();
    
    // 显示选中日期的任务
    renderHistoryTasks(dateString);
}

// 渲染历史任务列表
function renderHistoryTasks(dateString) {
    const tasks = getTasksForDate(dateString);
    historyTaskList.innerHTML = '';
    
    // 设置选中日期标题
    selectedDateTitle.textContent = `${getDisplayDateString(dateString)}的记录`;
    
    if (tasks.length === 0) {
        historyEncouragementMessage.style.display = 'block';
        historyEncouragementMessage.textContent = '这一天还没有记录哦';
    } else {
        historyEncouragementMessage.style.display = 'none';
        tasks.forEach((task) => {
            const taskItem = document.createElement('li');
            taskItem.className = 'task-item';
            taskItem.innerHTML = `
                <input type="checkbox" class="task-checkbox" checked disabled>
                <span class="task-text">${task}</span>
            `;
            historyTaskList.appendChild(taskItem);
        });
    }
}

// 获取保存的主题色
function getSavedThemeColor() {
    return localStorage.getItem('themeColor') || '#4caf50'; // 默认绿色
}

// 保存主题色
function saveThemeColor(color) {
    localStorage.setItem('themeColor', color);
}

// 应用主题色
function applyThemeColor(color) {
    // 更新CSS变量
    document.documentElement.style.setProperty('--theme-color', color);
    
    // 如果是预定义颜色，使用预定义的深色；否则生成一个深色版本
    if (themeColors[color]) {
        document.documentElement.style.setProperty('--theme-color-dark', themeColors[color].dark);
    } else {
        // 为自定义颜色生成一个深色版本
        const darkColor = generateDarkColor(color);
        document.documentElement.style.setProperty('--theme-color-dark', darkColor);
    }
    
    // 更新颜色选择器的值
    colorPicker.value = color;
    
    // 更新16进制输入框的值
    hexInput.value = color;
    
    // 更新颜色选择器中当前选中项
    colorOptions.forEach(option => {
        if (option.dataset.color === color) {
            option.classList.add('active');
        } else {
            option.classList.remove('active');
        }
    });
}

// 生成深色版本的颜色
function generateDarkColor(hexColor) {
    // 移除#号（如果存在）
    let color = hexColor.replace('#', '');
    
    // 如果是3位十六进制，转换为6位
    if (color.length === 3) {
        color = color.split('').map(char => char + char).join('');
    }
    
    // 如果不是6位十六进制，返回默认深色
    if (color.length !== 6) {
        return '#333333';
    }
    
    // 解析RGB值
    const r = parseInt(color.substr(0, 2), 16);
    const g = parseInt(color.substr(2, 2), 16);
    const b = parseInt(color.substr(4, 2), 16);
    
    // 将每个颜色分量减暗（乘以0.8）
    const darkR = Math.floor(r * 0.8);
    const darkG = Math.floor(g * 0.8);
    const darkB = Math.floor(b * 0.8);
    
    // 转换回十六进制并返回
    return `#${darkR.toString(16).padStart(2, '0')}${darkG.toString(16).padStart(2, '0')}${darkB.toString(16).padStart(2, '0')}`;
}

// 验证16进制颜色代码
function isValidHexColor(hex) {
    return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(hex);
}

// 切换主题选择面板显示状态
function toggleThemePanel() {
    themePanel.classList.toggle('hidden');
}

// 初始化主题选择器
function initThemeSelector() {
    // 设置初始主题色
    const savedColor = getSavedThemeColor();
    applyThemeColor(savedColor);
    
    // 为主题选择按钮添加事件监听器
    themeSelectorBtn.addEventListener('click', toggleThemePanel);
    
    // 为颜色选项添加事件监听器
    colorOptions.forEach(option => {
        option.addEventListener('click', function() {
            const color = this.dataset.color;
            applyThemeColor(color);
            saveThemeColor(color);
            themePanel.classList.add('hidden');
        });
    });
    
    // 为颜色选择器添加事件监听器
    colorPicker.addEventListener('input', function() {
        const color = this.value;
        applyThemeColor(color);
        saveThemeColor(color);
    });
    
    // 为16进制输入框添加事件监听器
    hexInput.addEventListener('input', function() {
        // 自动添加#号（如果用户没有输入）
        if (this.value.length > 0 && !this.value.startsWith('#')) {
            this.value = '#' + this.value;
        }
    });
    
    // 为应用按钮添加事件监听器
    applyHexBtn.addEventListener('click', function() {
        const hex = hexInput.value.trim();
        if (isValidHexColor(hex)) {
            applyThemeColor(hex);
            saveThemeColor(hex);
        } else {
            alert('请输入有效的16进制颜色代码（例如：#4caf50）');
        }
    });
    
    // 点击页面其他地方隐藏主题选择面板
    document.addEventListener('click', function(event) {
        if (!themePanel.contains(event.target) && 
            event.target !== themeSelectorBtn && 
            !themeSelectorBtn.contains(event.target)) {
            themePanel.classList.add('hidden');
        }
    });
}

// 初始化页面
function init() {
    // 设置当前日期显示
    currentDateElement.textContent = getDisplayDateString(getTodayString());
    
    // 渲染今日任务列表
    renderTodayTasks();
    
    // 添加事件监听器
    addBtn.addEventListener('click', addTodayTask);
    
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTodayTask();
        }
    });
    
    // 视图切换事件
    todayViewBtn.addEventListener('click', () => switchView('today'));
    historyViewBtn.addEventListener('click', () => switchView('history'));
    
    // 日历导航事件
    prevMonthBtn.addEventListener('click', () => {
        currentMonth.setMonth(currentMonth.getMonth() - 1);
        renderCalendar();
    });
    
    nextMonthBtn.addEventListener('click', () => {
        currentMonth.setMonth(currentMonth.getMonth() + 1);
        renderCalendar();
    });
    
    // 初始化主题选择器
    initThemeSelector();
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);