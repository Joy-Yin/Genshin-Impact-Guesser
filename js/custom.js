// to get current year
function getYear() {
    var currentDate = new Date();
    var currentYear = currentDate.getFullYear();
    document.querySelector("#displayYear").innerHTML = currentYear;
}

getYear();


// isotope js
$(window).on('load', function () {
    $('.filters_menu li').click(function () {
        $('.filters_menu li').removeClass('active');
        $(this).addClass('active');

        var data = $(this).attr('data-filter');
        $grid.isotope({
            filter: data
        })
    });

    var $grid = $(".grid").isotope({
        itemSelector: ".all",
        percentPosition: false,
        masonry: {
            columnWidth: ".all"
        }
    })
});

// nice select
$(document).ready(function () {
    $('select').niceSelect();
});

// client section owl carousel
$(".client_owl-carousel").owlCarousel({
    loop: true,
    margin: 0,
    dots: false,
    nav: true,
    navText: [],
    autoplay: true,
    autoplayHoverPause: true,
    autoplayTimeout: 3000,

    responsive: {
        0: {
            items: 1
        },
        768: {
            items: 2
        },
        1000: {
            items: 2
        }
    }
});

const backToTopBtn = document.getElementById("backToTop");

// 監聽網頁捲動事件
window.addEventListener("scroll", () => {
    // 當向下捲動超過 300px 時顯示按鈕，否則隱藏
    if (window.scrollY > 300) {
        backToTopBtn.classList.add("show");
    } else {
        backToTopBtn.classList.remove("show");
    }
});

// 點擊按鈕時平滑回到頂端
backToTopBtn.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

// 遊戲主要邏輯區
$(document).ready(function () {

    if ($('#grid-section').length === 0) {
        return; 
    }

    let currentRow = 1;
    const maxRows = 5;
    let secretAnswer = [];
    let isGameOver = false;

    // 初始化所有格子的 Flip 套件，設定為手動觸發，避免玩家自己點格子翻開
    $('.grid-cell').flip({
        axis: 'y',          // 左右翻轉
        trigger: 'manual',  // 只能透過程式控制翻轉
        speed: 1000          // 翻轉速度 1 秒
    });

    // 讀取角色資料
    function getCharData($el) {
        return [
            String($el.data('star') || '').trim(),
            String($el.data('name') || '').trim(),
            String($el.data('element') || '').trim(),
            String($el.data('weapon') || '').trim(),
            String($el.data('region') || '').trim(),
            String($el.data('version') || '').trim()
        ];
    }

    // 初始化 / 重置遊戲
    function initGame() {
        currentRow = 1;
        isGameOver = false;

        $('#game-result-area').addClass('d-none');
        $('.character-item').removeClass('selected');

        // 全部翻回正面（未翻開狀態）並清空背面內容
        $('.grid-cell').flip(false);
        setTimeout(() => {
            $('.grid-cell .back').empty().removeClass('cell-correct cell-wrong');
        }, 250);

        // 隨機抽取一位謎底角色
        const $cards = $('.character-item');
        const randomCard = $cards.eq(Math.floor(Math.random() * $cards.length));
        secretAnswer = getCharData(randomCard);
        // console.log('本局謎底：', secretAnswer);
    }

    // 點擊角色卡片事件
    $('.character-item').on('click', function () {
        if (isGameOver || $(this).hasClass('selected') || currentRow > maxRows) return;

        $(this).addClass('selected');
        const guessed = getCharData($(this));
        const $cells = $(`.row[data-row-index="${currentRow}"] .grid-cell`);
        let correctCount = 0;

        // 先預先準備好格子的背面文字與紅綠顏色(此時牌還沒翻)
        $cells.each(function (index) {
            const $back = $(this).find('.back');
            $back.text(guessed[index]);

            if (guessed[index] === secretAnswer[index]) {
                $back.addClass('cell-correct');
                correctCount++;
            } else {
                $back.addClass('cell-wrong');
                if (index === 5) {
                    const gVer = parseFloat(guessed[index]);
                    const sVer = parseFloat(secretAnswer[index]);
                    if (gVer < sVer) $back.html(`${guessed[index]} <span class="material-symbols-outlined">arrow_drop_up</span>`);
                    if (gVer > sVer) $back.html(`${guessed[index]} <span class="material-symbols-outlined">arrow_drop_down</span>`);
                }
            }
        });

        // 執行平滑捲動到上方格子區，並在捲動停止後才開始翻牌
        // 使用 'html, body' 動畫完成後觸發，加上 .promise().done() 確保只執行一次
        $('html, body').animate({
            scrollTop: $('#grid-section').offset().top - 100
        }, 450).promise().done(function () {

            // 抵達翻牌區後，間隔 220ms 依序翻開牌
            $cells.each(function (index) {
                setTimeout(() => {
                    $(this).flip(true);
                }, index * 220);
            });

            // 等最後一張牌翻轉動畫（500ms）完全結束後，再結算勝負
            const totalFlipTime = (5 * 220) + 500;
            setTimeout(() => {
                if (correctCount === 6 || guessed[1] === secretAnswer[1]) {
                    isGameOver = true;
                    $('.character-item').addClass('selected');
                    $('#result-message').attr('class', 'alert alert-success d-inline-block fw-bold mb-2')
                        .text(`恭喜猜對了！謎底就是${secretAnswer[1]}，總共花了${currentRow}次！`);
                    $('#game-result-area').removeClass('d-none');
                } else if (currentRow >= maxRows) {
                    isGameOver = true;
                    $('#result-message').attr('class', 'alert alert-danger d-inline-block fw-bold mb-2')
                        .text(`五次機會已用完！正確答案是${secretAnswer[1]}。`);
                    $('#game-result-area').removeClass('d-none');
                } else {
                    currentRow++;
                }
            }, totalFlipTime);

        });
    });


    // 重置按鈕
    $('#reset-grid-btn').on('click', initGame);

    // 啟動遊戲
    initGame();
});
