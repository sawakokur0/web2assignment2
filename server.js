const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = 3000;

app.use(express.static('public'));

app.get('/api/user-data', async (req, res) => {
    try {
        // 1. Random User API
        const userRes = await axios.get('https://randomuser.me/api/');
        const user = userRes.data.results[0];

        // 2. REST Countries API
        const countryName = user.location.country;
        const countryRes = await axios.get(`https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}?fullText=true`);
        const countryData = countryRes.data[0];

        // 3. Exchange Rate API
        const currencyCode = Object.keys(countryData.currencies)[0];
        const exchangeRes = await axios.get(`https://v6.exchangerate-api.com/v6/${process.env.EXCHANGE_RATE_KEY}/latest/${currencyCode}`);
        
        const rates = {
            base: currencyCode,
            USD: exchangeRes.data.conversion_rates.USD,
            KZT: exchangeRes.data.conversion_rates.KZT
        };

        // 4. GNews API (Используем GNews вместо NewsAPI, чтобы избежать проблем с регистрацией)
        const gnewsRes = await axios.get(`https://gnews.io/api/v4/search?q=${encodeURIComponent(countryName)}&lang=en&max=5&apikey=${process.env.GNEWS_API_KEY}`);

        // Отправляем очищенные данные на фронтенд
        res.json({
            user: {
                firstName: user.name.first,
                lastName: user.name.last,
                gender: user.gender,
                picture: user.picture.large,
                age: user.dob.age,
                dob: new Date(user.dob.date).toLocaleDateString(),
                city: user.location.city,
                country: countryName,
                address: `${user.location.street.number} ${user.location.street.name}`
            },
            country: {
                name: countryData.name.common,
                capital: countryData.capital ? countryData.capital[0] : 'N/A',
                languages: Object.values(countryData.languages || {}).join(', '),
                currency: currencyCode,
                flag: countryData.flags.svg
            },
            exchange: rates,
            news: gnewsRes.data.articles.map(a => ({
                title: a.title,
                image: a.image,
                desc: a.description,
                url: a.url
            }))
        });
    } catch (error) {
        // Выводим детальную ошибку в консоль, чтобы понять, какой именно API упал
        console.error("API Error Detail:", error.response ? error.response.data : error.message);
        res.status(500).json({ error: 'Failed to retrieve data' });
    }
});

app.listen(PORT, () => console.log(`Server running at http://localhost:3000`));