
//stickySidebar by Greg
(function ($) {
    $.fn.stickySidebar = function (options) {
        // Default settings
        var settings = $.extend({
            container: ".container", // parent container
            offsetTop: 20,           // distance from top of viewport
            minWidth: 0              // disable stickiness below this screen width
        }, options);

        return this.each(function () {
            var $sidebar   = $(this);
            var $container = $(settings.container);

            if (!$sidebar.length || !$container.length) return;

            function updateSidebar() {
                var windowWidth    = $(window).width();
                if (windowWidth < settings.minWidth) {
                    // reset if screen is too small
                    $sidebar.css({ position: "static", top: "auto", width: "auto" });
                    return;
                }

                var sidebarHeight   = $sidebar.outerHeight();
                var containerTop    = $container.offset().top;
                var containerHeight = $container.outerHeight();
                var containerWidth  = $container.width();
                var scrollTop       = $(window).scrollTop();
                var maxScroll       = containerTop + containerHeight - sidebarHeight - settings.offsetTop;

                if (scrollTop >= maxScroll) {
                    // stick to bottom of container
                    $sidebar.css({
                        position: "absolute",
                        top: (containerHeight - sidebarHeight) + "px",
                        width: containerWidth + "px"
                    });
                } else if (scrollTop >= containerTop - settings.offsetTop) {
                    // stick to viewport top
                    $sidebar.css({
                        position: "fixed",
                        top: settings.offsetTop + "px",
                        width: containerWidth + "px"
                    });
                } else {
                    // normal flow
                    $sidebar.css({
                        position: "static",
                        top: "auto",
                        width: "auto"
                    });
                }
            }

            $(window).on("scroll resize", updateSidebar);
            updateSidebar();
        });
    };
})(jQuery);