import React, { useRef, useState } from 'react'
import '../scss/style.scss'

function FormMessage() {

    // Состояние для имени
    // const [username, setUsername] = useState('')

    // Обработчик изменения поля
    function handleUsernameChange(event) {
        setUsername(event.target.value)
    }



    // ВАЛИДАЦИЯ ПОЛЕЙ
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [message, setMessage] = useState('')

    // состояние для ошибок
    const [errors, setErrors] = useState({
        username: '',
        email: '',
        message: ''
    })

    // состояние тронутости
    const [touched, setTouched] = useState({
        username: false,
        email: false,
        message: false
    })

    // валидация для каждого поля
    function validateUsername(value) {
        if (value.trim().length === 0) {
            return 'Имя обязательно для заполнения'
        }

        if (value.trim().length < 2) {
            return 'Имя должно содержать минимум 2 символа'
        }

        // символ - цифра?
        if (/^\d/.test(value.trim())) {
            return 'Имя не может начинаться с цифры'
        }

        if (/[!@#$%^&*]/.test(value.trim())) {
            return 'Имя не должно содержать спец символы'
        }

        return '';
    }

    function validateEmail(value) {
        if (value.trim().length === 0) {
            return 'Email обязательно '
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailPattern.test(value)) {
            return 'Введите корректную почту'
        }
        return ''
    }

    function validateMessage(value) {
        if (value.trim().length > 200) {
            return 'Сообщение должно содержать максимум 200 символа'
        }

        if (value.trim().length < 10) {
            return 'Сообщение должно содержать минимум 10 символов'
        }

        return '';
    }

    // Обработчик изменения поля (универсальный)
    function handleChange(fieldName) {
        return function (event) {
            markInteraction(); //ДЛЯ ЗАЩИТЫ ОТ СПАМ-БОТОВ
            const value = event.target.value;
            let error = '';

            // Обновление состояния поля
            switch (fieldName) {
                case 'username':
                    setUsername(value);
                    error = validateUsername(value);
                    break;
                case 'email':
                    setEmail(value);
                    error = validateEmail(value);
                    break;
                case 'message':
                    setMessage(value);
                    error = validateMessage(value);
                    break;
            }

            setErrors(prev => ({
                ...prev,
                [fieldName]: error
            }))
        }
    }

    // Обработчик потери фокуса
    function handleBlur(fieldName) {
        return function () {
            setTouched(prev => ({
                ...prev,
                [fieldName]: true
            }))
        }
    }



    // ЗАЩИТА ОТ СПАМ-БОТОВ

    // useRef для тайминга (защита от спама)
    const pageLoadTime = useRef(Date.now())

    // Время первого взаимодействия с формой
    const firstInteractionTime = useRef(null)

    // Время последнего нажатия клавиши
    const lastKeystrokeTime = useRef(null)

    // Счетчик попаток отправки
    const submitAttempts = useRef(0)

    // ф-ии отметки взаимодействия
    function markInteraction() {
        const now = Date.now();
        if (firstInteractionTime.current === null) {
            firstInteractionTime.current = now;
        }

        lastKeystrokeTime.current = now;
    }

    function checkSpamProtection() {
        const now = Date.now();

        // Проверка 1: форма открыта менее 3 секунд назад
        const timeSincePageLoad = now - pageLoadTime.current;
        if (timeSincePageLoad < 3000) {
            return {
                isSpam: true,
                spam: 'Пожалуйста, ознакомьтесь с формой перед заполнением. Попробуйте через несколько секунд.'
            };
        }

        // Проверка 2: от первого ввода до отправки менее 2 секунд
        if (firstInteractionTime.current !== null) {
            const fillDuration = now - firstInteractionTime.current;
            if (fillDuration < 200) {
                return {
                    isSpam: true,
                    spam: 'Вы заполнили форму слишком быстро! Пожалуйста, проверьте данные.'
                };
            }
        }

        // Проверка 3: между последним нажатием клавиши и отправкой менее 500 мс
        if (lastKeystrokeTime.current !== null) {
            const timeSinceLastKeystroke = now - lastKeystrokeTime.current;
            if (timeSinceLastKeystroke < 500) {
                return {
                    isSpam: true,
                    spam: 'Подозрительная активность. Пожалуйста, подождите секунду.'
                };
            }
        }

        // Проверка 4: слишком много попыток отправки
        submitAttempts.current += 1;
        if (submitAttempts.current > 3) {
            return {
                isSpam: true,
                spam: 'Слишком много попыток отправки. Пожалуйста, подождите минуту.'
            };
        }

        // Все проверки пройдены - это не спам
        return { isSpam: false, spam: '' };
    }




    //ОБРАБОТЧИК ОТПРАВКИ ФОРМЫ
    function handleSubmit(event) {
        event.preventDefault(); // отменяем перезагрузку страницы

        // 1. Проверка на спам
        const spamCheck = checkSpamProtection();
        if (spamCheck.isSpam) {
            alert(spamCheck.spam); // показываем предупреждение
            return; // прерываем отправку
        }

        // 2. Собираем данные для сохранения (БЕЗ ПАРОЛЯ!)
        const dataToSave = {
            username: username,
            email: email,
            message: message,
            savedAt: new Date().toISOString() // сохраняем дату
        };

        // 3. Записываем в localStorage
        // localStorage.setItem('registrationData', JSON.stringify(dataToSave));

        // 3. Получаем старые отправки
        const existingSubmissions =
            JSON.parse(localStorage.getItem('submissions')) || [];

        // 4. Добавляем новую отправку
        existingSubmissions.push(dataToSave);

        // 5. Сохраняем обновлённый массив
        localStorage.setItem(
            'submissions',
            JSON.stringify(existingSubmissions)
        );

        // 5. Показываем сообщение об успехе
        alert('Данные сохранены.');

        // 6. Сбрасываем счётчик попыток
        submitAttempts.current = 0;
    }



    // ПРОВЕРКА: ЕСТЬ ЛИ ОШИБКИ? - КНОПКА НЕАКТИВНА
    const hasErrors =
        errors.username ||
        errors.email ||
        errors.message ||
        !username ||
        !email;


    return (
        <div>
            <section className="offer">
                <div className="offer__title">
                    Get <span className="text_accent">20% Off</span> on first Purchase
                </div>
                <form className="offer__form" onSubmit={handleSubmit}>
                    {/* почта */}
                    <div>
                        <input type="email"
                            required
                            id='email'
                            placeholder="your email address"
                            value={email}
                            onChange={handleChange('email')}
                            onBlur={handleBlur('email')}
                        />
                        {touched.email && errors.email && (
                            <span className='error-message'>{errors.email}</span>
                        )}
                    </div>
                    {/* Имя */}
                    <div>
                        <input type="text"
                            required
                            id='username'
                            placeholder="your FIO"
                            value={username}
                            onChange={handleChange('username')}
                            onBlur={handleBlur('username')}
                        />
                        {touched.username && errors.username && (
                            <span className='error-message'>{errors.username}</span>
                        )}
                    </div>
                    <p>Вы ввели: {username}</p>
                    {/* сообщение */}
                    <div>
                        <input
                            type="text"
                            id='message'
                            placeholder="your message"
                            value={message}
                            onChange={handleChange('message')}
                            onBlur={handleBlur('message')}
                        />

                        <p
                            className={
                                message.trim().length >= 10
                                    ? 'counter-success'
                                    : 'counter-error'
                            }
                        >
                            Введено {message.length} символов (минимум 10)
                        </p>

                        {touched.message && errors.message && (
                            <span className='error-message'>
                                {errors.message}
                            </span>
                        )}
                    </div>
                    <button type="submit" disabled={hasErrors}>Send Message</button>
                </form>
            </section>
        </div>
    )
}

export default FormMessage
