document.getElementById('fetchUser').addEventListener('click', async () => {
    const display = document.getElementById('displayArea');
    
    // Показываем индикатор загрузки
    display.innerHTML = '<div class="loader">Fetching data from server...</div>';

    try {
        const response = await fetch('/api/user-data');
        if (!response.ok) throw new Error('Server unreachable');
        
        const data = await response.json();

        // Формируем HTML структуру согласно требованиям задания
        display.innerHTML = `
            <div class="card user-card">
                <img src="${data.user.picture}" alt="Profile Picture">
                <div class="details">
                    <h2>${data.user.firstName} ${data.user.lastName}</h2>
                    <p><strong>Gender:</strong> ${data.user.gender}</p>
                    <p><strong>Age:</strong> ${data.user.age} (DOB: ${data.user.dob})</p>
                    <p><strong>Address:</strong> ${data.user.address}, ${data.user.city}, ${data.user.country}</p>
                </div>
            </div>

            <div class="card country-card">
                <h3>Country Information</h3>
                <img src="${data.country.flag}" class="flag-img" alt="National Flag">
                <p><strong>Country:</strong> ${data.country.name}</p>
                <p><strong>Capital City:</strong> ${data.country.capital}</p>
                <p><strong>Official Language(s):</strong> ${data.country.languages}</p>
                
                <div class="exchange-box">
                    <strong>Exchange Rates:</strong><br>
                    1 ${data.country.currency} = ${data.exchange.USD} USD<br>
                    1 ${data.country.currency} = ${data.exchange.KZT} KZT
                </div>
            </div>

            <div class="news-container">
                <h3>Latest News in ${data.user.country}</h3>
                <div id="newsItems"></div>
            </div>
        `;

        // Обработка массива новостей (GNews)
        const newsItems = document.getElementById('newsItems');
        if (data.news && data.news.length > 0) {
            data.news.forEach(article => {
                const newsHtml = `
                    <div class="news-item">
                        <h4>${article.title}</h4>
                        ${article.image ? `<img src="${article.image}" alt="News Image">` : ''}
                        <p>${article.desc || 'No description available.'}</p>
                        <a href="${article.url}" target="_blank">Read Full Article</a>
                    </div>
                `;
                newsItems.innerHTML += newsHtml;
            });
        } else {
            newsItems.innerHTML = '<p>No headlines found for this country.</p>';
        }

    } catch (err) {
        console.error(err);
        display.innerHTML = '<p class="error">Error: Could not connect to the server or retrieve data.</p>';
    }
});