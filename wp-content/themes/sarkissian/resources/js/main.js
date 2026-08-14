var sarkissian_states = [];

jQuery(document).ready(function ($) {

    var thiss;
    let ajax_request;
    var price_range_field;

    var individual_id = '';
    function generateEventId() {
        return 'evt_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    }
    const eventId = generateEventId();

    function update_individual_id(){
        let info = {};
        info['action'] = 'i_get_individual_id';

        if (ajax_request)
            ajax_request.abort();

        ajax_request = $.post(i_infos.ajax_url, info).done(function (data) {
            individual_id = data;
            pintrk("set", {"external_id": individual_id});


            pintrk('track', 'pagevisit', {
                external_id: individual_id,
                user_data: {
                    external_id: [
                        individual_id
                    ]
                }
            });
        });
    }
    update_individual_id();
    $('.i_scroll_to').click(i_scroll_to);

    function i_scroll_to(e) {
        e.preventDefault();
        var scroll_to_el = $(this).attr('href'); //data-scroll_to
        i_scroll_to_el(scroll_to_el);
        return false;
    }

    function i_scroll_to_el(scroll_to_el) {
        if ($(scroll_to_el).length) {
            $('html,body').animate({'scrollTop': ($(scroll_to_el).offset().top - $('#masthead').height() - 60)}, 500);
            i_scrolled_to(scroll_to_el);
        }
    }

    function i_scrolled_to(scrolled_to) {
        if (scrolled_to == '#select_product_parent_form')
            $('#select_product_parent_form').fadeOut(200).delay(400).fadeIn(200);
    }

    $(".widget-area#secondary").stickySidebar({
        container: ".post-sidebar",
        offsetTop: $('#masthead').height() + 4,
        minWidth: 850 // disable on mobile < 850px
    });

    //console.log('v 1.0.0.0.0');
    $(document).on('gform_post_render', function(event, form_id, current_page){ //console.log('gform loaded');
        $('.i_country select').change();
        make_states_autocomplete();
        if( $('#gform_'+form_id).hasClass('i_contact_form') && !$('#gform_'+form_id).parents('.i_contact_vertical').length ){ console.log('gform contact loaded');
            $('.i_contact_form .gform-body').prepend('<div class="i_left_side"></div><div class="i_right_side"></div>');
            $('.i_contact_form .i_left_side').append( $('.i_in_left') );
            $('.i_contact_form .i_right_side').append( $('.i_in_right, #gform_'+form_id+' .gform_footer') );
        }

    });

    $('body').on('change', '.i_where_you_find_us_selector select, .i_where_you_find_us_other_other input', function(){
        let t_val = $(this).val();
        /*if( $(this).parents('i_where_you_find_us_selector').length && $(this).val() == 'Other' ) {
            if( $('.i_where_you_find_us_other_other input').val() )
                t_val = $('.i_where_you_find_us_other_other input').val();
        }*/
        $('.i_where_you_find_us_other input').val( t_val );
    });

    $(document).on("gform_confirmation_loaded", function (e, form_id) {
        i_scroll_to_el('.gform_confirmation_wrapper');
    });

    let currentFormData = {}; // Temporary storage
    $('body').on('submit', '.gform_wrapper form', function(e) {

        // temporally prevent form from submitting on submit
        e.preventDefault();

        // lets get the form data as serialised array
        let formData = $(this).serializeArray();

        // loop thru our form data and add them to our form object
        $.each(formData, function(i, field) {
            // add by key name and field value to object
            currentFormData[field.name] = field.value;
        });

        // now let finish what we started and submit the form!
        this.submit();
    });

    $('body').on('change', '.i_consent_type_trigger input[type="checkbox"]', function(e) {
        if( $(this).is(":checked") ) {
            $('.i_consent_type select').val('Explicit Consent');
        } else {
            $('.i_consent_type select').val('Implied Consent');
        }
    });
    jQuery(document).on('gform_confirmation_loaded', function(event, formId){

        //console.log('gform_confirmation_loaded');
        let email = '', form_name = 'ContactUs';
        let firstName = '';
        let lastName = '';

        // if we got form data
        if(currentFormData) {

            if(formId == 1) {
                // run code specific to form ID 1
                email = currentFormData['input_3'];
                firstName = currentFormData['input_1'];
                lastName = currentFormData['input_6'];
            } else if(formId == 2) {
                // run code specific to form ID 2
                email = currentFormData['input_3'];
                firstName = currentFormData['input_1'];
                lastName = currentFormData['input_6'];
                form_name = 'AskQuestion';
            }

            currentFormData = {};
        }

        const fullName = `${firstName} ${lastName}`.trim();
        let pin_data = {
            event_id: eventId, //'eventId0003',
            lead_type: form_name,
            name: fullName,
            email: email
        }; //console.log(pin_data);
        pintrk('track', 'lead', pin_data);
        pintrk('track', 'formSubmit', pin_data);
    });

    /////////////////////
    $('body').on('change', '.i_state_selector', i_state_selected);

    function i_state_selected() {
        var thiss = $(this);
        var state_txt_field = $('#' + thiss.attr('id').replace('_selector', ''));
        state_txt_field.val(thiss.val());
    }

    $('body').on('change', '.i_country select', i_country_selected);

    sarkissian_states = Object.keys( JSON.parse( sarkissian_forms_data.states ) );
    function make_states_autocomplete(){
        $('.i_custom_state, #custom_state').each(function(index, el){
            if( !$(el).hasClass('ui-autocomplete-input') ){
                $( el ).autocomplete({
                    source: sarkissian_states
                });
            }
        });
    }
    make_states_autocomplete();

    function i_country_selected() {
        var t_val = $(this).val();
        //$('.i_state_selector').val('').change();
        if ($('.i_state_selector .state_of_country[data-country="' + t_val + '"]').length) {
            $('.i_state_selector .state_of_country').hide();
            $('.i_state_selector .state_of_country[data-country="' + t_val + '"]').show();

            $('.i_state_selector').show().change().blur().focus();
            $('.i_custom_state').hide();
        } else {
            $('.i_state_selector').hide().blur().focus();
            $('.i_custom_state').show().change();
            $('.i_state_selector .state_of_country').show();
        }
    }

    $('.i_country select').change();

    /*setTimeout( function(){
        $('.i_faq_cat_div').eq(0).find('.accordion-title').eq(0).click();
    }, 500 );*/
    setTimeout( function(){
        $('.accordion-title>span').contents().unwrap().wrap('<h3/>');
    }, 100 );
    //$('.i_autoplay_slider .slider')
    $('body').on('click', '.i_autoplay_slider .flickity-button', function (event, pointer) {
        $(this).parents('.slider').flickity('playPlayer');
    });


    //Fancybox
    Fancybox.bind(".i_fancybox, .have_fancybox a", {
        on: {
            done: (fancybox) => {
                // here `fancybox` refers to the current instance
            },
        },
    });

    Fancybox.bind('.i_active_gallery_item [data-fancybox="gallery"]', {
        Thumbs : {
            type: "classic"
        }
    });

    //masonry
    let i_portfolio_gallery = $('.i_portfolio_gallery.i_masonry').masonry({
        // options
        itemSelector: '.i_gallery_item.i_active_gallery_item',
        gutter: 10,
        horizontalOrder: true,
        columnWidth: '.grid-sizer',
        percentPosition: true,
        transitionDuration: '0.4s', //Duration of the transition when items change position or appearance
        stagger: '0.03s' //Staggers item transitions, so items transition incrementally after one another.
    });
    i_portfolio_gallery.imagesLoaded().progress( function() {
        i_portfolio_gallery.masonry('layout');
    });


    //Gallery Filter
    let gallery_items_showing_n = 12;
    let gallery_items_per_page = 12;

    $('.i_gallery_filter').click(i_gallery_filter);
    function i_gallery_filter(){
        if( $(this).hasClass('i_active') )
            return false;

        gallery_items_showing_n = 12;
        $(this).parents('.i_gallery_filters').find('.i_active').removeClass('i_active');
        $(this).addClass('i_active');

        let gallery_container = $(this).parents('.i_gallery_container');
        let filter_id = '';
        let filter_group = '';
        let filters_data = {};

        gallery_container.find('.i_gallery_filters').each(function(index, el){
            filter_group = $(el).data('filter-group');
            filter_id = $(el).find('.i_gallery_filter.i_active').attr('data-filter_id');
            filters_data[filter_group] = filter_id;
        });

        //console.log(filters_data); return;
        let search_classes = '';

        $.each( filters_data, function( key, value ) {
            if( value )
                search_classes+= '.'+key + "_" + value+'';
        });

        gallery_container.find('.i_gallery_item').each(function(index, el){
            can_show = true;

            //Now let's check and filter by filtered classes
            if(search_classes){ //console.log('search_classes='+search_classes);
                if (!$(el).is(search_classes)) {
                    can_show = false;
                }
            }

            //It's time to determinate show or hide process
            if( !can_show ){
                $(el).removeClass('i_filtered_item');
            } else {
                $(el).addClass('i_filtered_item');
            }
        });
        setTimeout(function(){
            show_gallery_filtered_items( gallery_container );
            i_scroll_to_el('.i_gallery_container');
            }, 100
        );
    }

    function show_gallery_filtered_items( gallery_container ){
        let gallery_item_n = 1;
        //console.log('gallery_items_showing_n='+gallery_items_showing_n);
        gallery_container.find('.i_gallery_item').each(function(index, el){
            //console.log('gallery_item_n='+gallery_item_n);
            if( gallery_item_n <= gallery_items_showing_n && $(el).hasClass('i_filtered_item') ){
                //console.log('showing='+gallery_item_n+' -> index='+index);
                $(el).fadeIn(300).addClass('i_active_gallery_item');
                gallery_item_n++;
            } else {
                //console.log('hide index='+index);
                $(el).hide().removeClass('i_active_gallery_item');
            }
        });

        if( gallery_items_showing_n >= gallery_container.find('.i_gallery_item.i_filtered_item').length ){
            $('.i_gallery_container .i_load_more_items').hide();
        } else {
            $('.i_gallery_container .i_load_more_items').show();
        }

        gallery_filters_render();
        i_portfolio_gallery.masonry('reloadItems').masonry('layout');
    }

    $('.i_gallery_container .i_load_more_items').click(i_load_more_items);
    function i_load_more_items(){
        gallery_items_showing_n+= gallery_items_per_page;

        show_gallery_filtered_items( $('.i_gallery_container') );
    }
    show_gallery_filtered_items( $('.i_gallery_container') );


    $(window).on("scroll resize", gallery_filters_render);
    function gallery_filters_render(){

        let $container = $(".i_portfolio_gallery");
        let $fixed = $(".i_gallery_filters[data-filter-group=\"gallery_cat\"]");
        if( !$container.length || !$fixed.length )
            return;

        let gap = 300;
        let containerTop = $container.offset().top;
        let containerBottom = containerTop + $container.outerHeight();

        let scrollTop = $(window).scrollTop();
        let windowHeight = $(window).height();
        let windowWidth = $(window).width();

        if( windowWidth < 600 )
            gap = 250;

        let isFixed = $container.outerHeight() > windowHeight - gap &&
            scrollTop + windowHeight - gap > containerTop &&
            scrollTop < containerBottom - windowHeight;

        if (isFixed) {
            $fixed.addClass('i_fixed');
        } else {
            $fixed.removeClass('i_fixed');
        }
    }


    let slick_slidesToShow = 9;
    let slick_centerMode = true;
    if( $('.clients_slider').children().length < 9 ) {
        //slick_slidesToShow = 5;
        slick_centerMode = false;
    }
    $('.clients_slider').slick({
        autoplay: true,
        infinite: true,
        speed: 300,
        autoplaySpeed: 4000,
        arrows: true,
        //asNavFor: '.slider-for', //uncomment when quote is actual
        centerMode: slick_centerMode,
        //centerPadding: '0px',
        dots: false,
        focusOnSelect: true,
        slidesToShow: slick_slidesToShow,
        prevArrow: "<span class='arrow_left'><i class='fa fa-chevron-left' aria-hidden='true'></i></span>",
        nextArrow: "<span class='arrow_right'><i class='fa fa-chevron-right' aria-hidden='true'></i></span>",
        responsive: [
            {
                breakpoint: 1200,
                settings: {
                    slidesToShow: 5
                }
            },
            {
                breakpoint: 849,
                settings: {
                    slidesToShow: 3
                }
            },
            {
                breakpoint: 500,
                settings: {
                    slidesToShow: 2
                }
            }
        ]
    });


    $('.i_loop_posts_slider').slick({
        autoplay: true,
        infinite: true,
        speed: 300,
        autoplaySpeed: 4000,
        arrows: true,
        //asNavFor: '.slider-for', //uncomment when quote is actual
        centerMode: slick_centerMode,
        //centerPadding: '0px',
        dots: false,
        focusOnSelect: true,
        slidesToShow: 1,
        prevArrow: "<span class='arrow_left'><i class='fa fa-chevron-left' aria-hidden='true'></i></span>",
        nextArrow: "<span class='arrow_right'><i class='fa fa-chevron-right' aria-hidden='true'></i></span>",
    });

    /*
    * Videos
    * */
    $('body').on('click', '.i_loop_video_div', function (e) {
        let t_video = $(this).find('video');
        if( !$(this).hasClass('i_playing_video') ) {
            $(this).addClass('i_playing_video');
            t_video.get(0).play();

            if( !$(this).hasClass('i_already_tracked') ) {
                $(this).addClass('i_already_tracked');
                let i_title = $(this).attr('data-title');
                if( !i_title )
                    i_title = 'Undefined';

                pintrk('track', 'watchvideo', {
                    event_id: eventId, //'eventId0001',
                    video_title: i_title
                });
            }
        } else {
            $(this).removeClass('i_playing_video');
            t_video.get(0).pause();
        }
    });
    $('body').on('click', '.i_video_preview', function (e) {
        if( !$(e.target).hasClass('i_generate_video') )
            $(this).find('.i_generate_video').click();
    });
    $('body').on('click', '.i_generate_video', function (e) {
        e.preventDefault();

        $('.i_video_item_inner.active').removeClass('active');
        stop_videos();
        let video_src = $(this).data('video_src');
        let video_h = $(this).parent('.i_video_preview').find('.i_preview_img').height();
        let video_item_div = $(this).parents('.i_video_item');

        if( !video_item_div.find('.i_video_div video').length ){
            let loop_video = (video_item_div.find('.i_video_div').data('loop_video'))?'loop':'';
            video_item_div.find('.i_video_div').html(
                '<video width="100%" height="'+video_h+'" controls '+loop_video+' controlslist="nodownload noremoteplayback noplaybackrate foobar"><source src="'+video_src+'" type="video/mp4"></video>'
            );
        }
        video_item_div.find('.i_video_item_inner').addClass('active');
        video_item_div.find('video').trigger('play');
        video_item_div.find('video').get(0).play();

        /*pintrk('track', 'watchvideo', {
            event_id: 'eventId0001',
            video_title: 'How to style your Parker Boots'
        });*/

        return false;
    });

    $('.i_video_div').each(function(index, el){
        if( $(el).find('video').length ) {
            $(el).parents('.i_video_item_inner').addClass('active');
            $(el).find('video').attr('muted', 'muted').trigger('play').get(0).play();
            $(el).find('video')[0].controls=false;
        }
    });

    function stop_videos(){
        $('video').each(function(index, el){
            $(el).get(0).pause();
            $(el).get(0).currentTime = 0;
        });
    }


    // 3D Models -
    $('.i_model_changer').click(i_model_change);
    function i_model_change(){
        if( $(this).hasClass('active_model') )
            return false;
        var model_id = $(this).data('model_id');
        var t_parent = $(this).parents('.model_3d_wrapper');
        t_parent.find('.active_model').removeClass('active_model');
        $(this).addClass('active_model');
        t_parent.find('iframe.model_3d_frame').attr('src', 'https://embed.imajize.com/'+model_id);
        return false;
    }
    $('.model_3d_wrapper:first-child .i_model_changers .i_model_changer:first-child').click();

    $('.models_3d_slider').slick({
        dots: false,
        infinite: true,
        arrows: true,
        centerMode: false,
        speed: 300,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: false,
        responsive: [
            {
                breakpoint: 1024,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1,
                }
            },
            {
                breakpoint: 600,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1
                }
            },
            {
                breakpoint: 480,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1
                }
            }
        ]
    });
    $('.models_3d_slider').on('beforeChange', function(event, slick, currentSlide, nextSlide){
        $('.model_3d_wrapper[data-slick-index='+nextSlide+']').find('.i_model_changers .i_model_changer:first-child').click();
    });
    // - 3D Models
});

//GX global functions
function i_setCookie(cname, cvalue, exdays) {
    var d = new Date();
    d.setTime(d.getTime() + (exdays * 24 * 60 * 60 * 1000));
    var expires = "expires=" + d.toUTCString();
    document.cookie = cname + "=" + cvalue + "; " + expires + "; path=/;";
}

function i_getCookie(cname) {
    var name = cname + "=";
    var ca = document.cookie.split(';');
    for (var i = 0; i < ca.length; i++) {
        var c = ca[i];
        while (c.charAt(0) == ' ') c = c.substring(1);
        if (c.indexOf(name) == 0) return c.substring(name.length, c.length);
    }
    return "";
}

function is_Numeric(num) {
    return !isNaN(num)
}

function getURLParameter(url, name) {
    return (RegExp(name + '=' + '(.+?)(&|$)').exec(url) || [, null])[1];
}

function i_get_query() {
    var url = document.location.href;
    var qs = url.substring(url.indexOf('?') + 1).split('&');
    for (var i = 0, result = {}; i < qs.length; i++) {
        qs[i] = qs[i].split('=');
        result[qs[i][0]] = decodeURIComponent(qs[i][1]);
    }
    return result;
}

function getPathFromUrl(url) {
    return url.split(/[?#]/)[0];
}

function toCurrency(number = 0, currency = 'AMD') {
    let local_code = 'ru-RU';

    return number.toLocaleString(local_code, {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 0
    });
}

// replaceALL function- Regular Expression Based Implementation
String.prototype.replaceAll = function (search, replacement) {
    var target = this;
    return target.replace(new RegExp(search, 'g'), replacement);
};
String.prototype.stripSlashes = function () {
    return this.replace(/\\(.)/mg, "$1");
}

